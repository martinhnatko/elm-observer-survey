/**
 * The task screen, in four parts with headings:
 *
 *   Instructions | App
 *   Source code  | Debugging tool (ElmObserver or the console)
 *
 * A task goes through three phases:
 *   intro   – the phase title, then (in the demo) the tour; code and app are covered
 *   running – the timer runs; the participant clicks a line and confirms
 *   done    – the result is recorded
 */

import { h } from "../core/dom";
import { getLang } from "../core/i18n";
import { createLabels, type Labels } from "../core/labels";
import type { RunnerMessage } from "../runner/protocol";
import type { Tool } from "../survey/design";
import { loadSource, type ScenarioSource } from "../tasks/source";
import { createAppPane } from "./app-pane";
import { createCodePane } from "./code-pane";
import { createGuidePane } from "./guide-pane";
import { addUsage, timeByTool } from "./measure";
import { showSplash } from "./splash";
import { createTaskBar } from "./task-bar";
import { showGiveUp, type GiveUpDialog } from "./give-up";
import { showTimeUp, type TimeUpNote } from "./time-up";
import { runTour, type Tour } from "./tour";
import { buildTourSteps } from "./tour-steps";
import type { Outcome, TaskOptions, TaskResult, TaskScreen, ToolLogEntry, Usage } from "./types";

/** If the app does not say "ready" in time, the task starts anyway. */
const READY_TIMEOUT_MS = 3000;

/**
 * Shows the phase title at once, and the task screen under it when its
 * source code has loaded. So the screen is never seen before the title.
 */
export function showTask(root: HTMLElement, options: TaskOptions): TaskScreen {
  const labels = createLabels();
  let screen: TaskScreen | null = null;
  let cancelled = false;

  // The title (not after a reload); splashGone resolves when it has gone.
  let titleGone: () => void = () => {};
  const splashGone = new Promise<void>((resolve) => (titleGone = resolve));
  const splash = options.resumed ? null : showSplash(options, labels, () => titleGone());
  if (!splash) titleGone();

  void loadSource(options.task.id).then((source) => {
    if (!cancelled) screen = renderTask(root, options, source, labels, splashGone);
  });
  return {
    cleanup: () => {
      cancelled = true;
      splash?.remove();
      screen?.cleanup();
    },
    relabel: () => (screen ? screen.relabel() : labels.rewrite()),
  };
}

function renderTask(
  root: HTMLElement,
  options: TaskOptions,
  source: ScenarioSource,
  labels: Labels,
  splashGone: Promise<void>,
): TaskScreen {
  let phase: "intro" | "running" | "done" = "intro";

  // Counters for the result
  let attempt = 0; // how many times the app was loaded
  let restarts = 0;
  let tourReplays = 0;

  // Timing and tool use (only while running)
  let startTime = 0;
  let startedAt = "";
  let timerHandle: number | undefined;
  const startTool: Tool = options.tool ?? "observer";
  let currentTool: Tool = startTool;
  const toolLog: ToolLogEntry[] = [];
  const earlierUsage: Usage = {}; // usage of app runs before a restart
  let currentUsage: Usage = {};

  let tour: Tour | null = null;
  let giveUpDialog: GiveUpDialog | null = null;
  let timeUpNote: TimeUpNote | null = null; // shown once, when the time limit is reached
  let onAppReady: (() => void) | null = null;

  // The four parts and the bar
  const guide = createGuidePane(options, labels, begin, confirmAnswer);
  const codePane = createCodePane(source, labels, (line) => guide.showSelectedLine(line));
  const app = createAppPane(options.task.id, source, options.tool, labels);
  const bar = createTaskBar(options.label, options.task.title, labels, {
    onReplayTour: () => startTour(true),
    onRestart: () => {
      restarts += 1;
      reloadApp();
    },
    onGiveUp: () => {
      giveUpDialog = showGiveUp(root, labels, () => finish("gaveUp"));
    },
  });

  root.replaceChildren(
    h("div", { class: "task-screen" },
      bar.element,
      h("div", { class: "task-main" },
        h("div", { class: "task-left" }, guide.element, codePane.element),
        h("div", { class: "task-right" }, app.element),
      ),
    ),
  );
  app.load(currentTool, attempt);
  window.addEventListener("message", onRunnerMessage);

  // Intro: code and app are covered, except during the tour.
  setCovered(!options.tour);
  void splashGone.then(afterSplash);

  function afterSplash() {
    if (options.tour && phase === "intro") startTour(false);
  }

  function setCovered(covered: boolean) {
    codePane.cover.hidden = !covered;
    app.cover.hidden = !covered;
  }

  /** Messages from the iframe: usage counters, tool changes, "ready" and errors. */
  function onRunnerMessage(event: MessageEvent<RunnerMessage>) {
    if (event.source !== app.frame.contentWindow || event.data?.source !== "survey-runner") return;
    const message = event.data;
    switch (message.type) {
      case "usage":
        currentUsage = { ...message.usage };
        break;
      case "tool":
        currentTool = message.tool;
        if (phase === "running") toolLog.push({ t: elapsed(), tool: message.tool, by: message.by });
        break;
      case "ready": {
        const callback = onAppReady;
        onAppReady = null;
        callback?.();
        break;
      }
      case "error":
        console.error("[runner]", message.message);
        break;
    }
  }

  /** Loads a fresh app (keeping the usage counters of the old one). */
  function reloadApp() {
    addUsage(earlierUsage, currentUsage);
    currentUsage = {};
    attempt += 1;
    app.load(currentTool, attempt);
  }

  // Tour

  /** replaying = opened again with the "?" button during the task. */
  function startTour(replaying: boolean) {
    if (tour) return;
    const toolBefore = app.runner()?.tool() ?? currentTool;
    if (replaying) {
      tourReplays += 1;
    } else {
      setCovered(false);
      // During the first tour, Next is the only action; the task starts after it.
      guide.startButton.disabled = true;
    }

    const parts = { guide: guide.element, code: codePane.element, app, startButton: guide.startButton, tool: options.tool };
    tour = runTour(buildTourSteps(parts, replaying), (result) => {
      tour = null;
      if (replaying) {
        app.runner()?.setTool(toolBefore, "survey"); // the tour may have switched the tool
      } else {
        setCovered(phase === "intro");
        guide.startButton.disabled = phase !== "intro";
        options.onTourEnd(result);
      }
    });
  }

  // Running

  function begin() {
    if (phase !== "intro") return;
    guide.startButton.disabled = true;
    currentTool = startTool;

    // A fresh app with the start tool; the clock starts when it is ready.
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      phase = "running";
      startTime = performance.now();
      startedAt = new Date().toISOString();
      toolLog.push({ t: 0, tool: currentTool, by: "start" });
      setCovered(false);
      codePane.code.setSelectable(true);
      guide.showReport();
      bar.showActions();
      timerHandle = window.setInterval(tick, 250);
      tick();
    };
    onAppReady = go;
    window.setTimeout(go, READY_TIMEOUT_MS);
    reloadApp();

    // Usage before the start (during the tour) does not count.
    for (const key of Object.keys(earlierUsage)) delete earlierUsage[key];
  }

  function elapsed(): number {
    return Math.round(performance.now() - startTime);
  }

  /** Updates the timer. At the limit a note appears once; the task goes on and the timer counts below zero. */
  function tick() {
    const left = options.timeLimitMs - (performance.now() - startTime);
    bar.setTimeLeft(left);
    if (left <= 0 && !timeUpNote) {
      giveUpDialog?.remove();
      timeUpNote = showTimeUp(root, labels);
    }
  }

  function confirmAnswer() {
    if (phase === "running" && codePane.code.selectedLine() !== null) finish("answered");
  }

  // Done

  function finish(outcome: Outcome) {
    if (phase !== "running") return;
    phase = "done";
    giveUpDialog?.remove();
    timeUpNote?.remove();
    tour?.stop();
    window.clearInterval(timerHandle);
    codePane.code.setSelectable(false);

    done(buildResult(outcome));
  }

  function buildResult(outcome: Outcome): TaskResult {
    const ms = elapsed(); // the real time, also past the limit
    const line = outcome === "answered" ? codePane.code.selectedLine() : null;
    return {
      taskId: options.task.id,
      position: options.position,
      tool: options.tool,
      startTool,
      startedAt,
      resumed: options.resumed,
      line,
      correct: line !== null && source.bugLines.includes(line),
      ms,
      outcome,
      selectionChanges: codePane.code.selectionChanges(),
      bugLines: source.bugLines,
      toolLog,
      msByTool: timeByTool(toolLog, ms),
      toolAtAnswer: currentTool,
      switches: toolLog.filter((entry) => entry.by === "user").length,
      tourReplays,
      restarts,
      usage: addUsage({ ...earlierUsage }, currentUsage),
      timeLimitMs: options.timeLimitMs,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  }

  function done(result: TaskResult) {
    cleanup();
    options.onFinished(result);
  }

  function cleanup() {
    tour?.stop();
    window.clearInterval(timerHandle);
    window.removeEventListener("message", onRunnerMessage);
  }

  function relabel() {
    labels.rewrite();
    tour?.relabel();
    app.runner()?.setLang(getLang());
  }

  return { cleanup, relabel };
}
