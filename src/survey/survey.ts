/**
 * The survey flow, screen by screen:
 *
 *   welcome → about you → demo (with the tour) → task 1 → rating
 *           → task 2 → rating → final questions → results
 *
 * The header (title, progress, theme and language) stays on every screen.
 * Progress is saved, so a reload continues where the participant was; a
 * task interrupted by a reload starts again and is marked as resumed.
 *
 * URL parameters: ?lang=sk|en, ?g=1|2 (group; random without it),
 * ?src=<channel>, ?reset=1 (start again).
 */

import { h } from "../core/dom";
import { fill, getLang, parseLang, setLang, tr, type Lang } from "../core/i18n";
import { applyTheme, savedTheme } from "../core/theme";
import { BACKGROUND, FINAL, RATING } from "../form/questions";
import { createHeader, type Header, type StepStatus } from "../pages/header";
import { isMobile, renderMobile } from "../pages/mobile";
import { renderQuestionPage } from "../pages/question-page";
import { renderResults } from "../pages/results";
import { renderWelcome } from "../pages/welcome";
import { showTask } from "../task/task-screen";
import { TASKS } from "../tasks/tasks";
import { T } from "../texts";
import { config } from "./config";
import { buildSteps, taskTool, type Step } from "./design";
import { clearState, loadState, newState, saveState, type SurveyState } from "./state";
import { send } from "./submit";
import { testTimeLimit } from "./test-hooks";

const steps: Step[] = buildSteps();
/** The demo's step; the two measured tasks follow it. */
const DEMO_STEP = steps.findIndex((step) => step.kind === "task");

let state: SurveyState;
let header: Header;
let content: HTMLElement;
/** True for the first page after a reload in the middle of the survey. */
let showResumeNote = false;

// What is on screen now
let leaveScreen: () => void = () => {};
/** Writes the running task's texts in a new language; null when no task is shown. */
let relabelTask: (() => void) | null = null;
let taskOnScreen = false;

export function startSurvey(root: HTMLElement): void {
  const params = new URLSearchParams(location.search);
  if (params.get("reset") === "1") {
    clearState();
    removeUrlParam("reset"); // so a later reload does not erase the progress again
  }
  applyTheme(savedTheme());

  const saved = loadState();
  showResumeNote = saved !== null && saved.stepIndex > 0;
  state = saved ?? newState(params);
  setLang(parseLang(params.get("lang")) ?? state.lang);
  state.lang = getLang();
  saveState(state);

  header = createHeader({ statuses: progressStatuses, onLanguageChange: changeLanguage });
  content = h("div", { attrs: { id: "content" } });
  root.replaceChildren(header.element, content);

  // Ask before leaving the page in the middle of a task.
  window.addEventListener("beforeunload", (event) => {
    if (taskOnScreen) event.preventDefault();
  });

  render();
}

// Moving through the survey

function next() {
  state.stepIndex = Math.min(state.stepIndex + 1, steps.length - 1);
  saveState(state);
  render();
  window.scrollTo(0, 0);
}

/** Saves a record and sends it; every record also carries the group, language and source. */
function record(step: string, payload: object) {
  const full = { ...payload, group: state.group, lang: state.lang, source: state.source };
  state.records.push({ step, payload: full });
  saveState(state);
  send(state.session, step, full);
}

function changeLanguage(lang: Lang) {
  setLang(lang);
  state.lang = lang;
  saveState(state);
  if (relabelTask) {
    // A running task is not drawn again (that would restart it): only its texts change.
    document.title = tr(T.appTitle);
    header.update();
    relabelTask();
  } else {
    render();
  }
}

/** Demo, task 1, task 2: done, current or still to do. A task waiting for its rating counts as done. */
function progressStatuses(): StepStatus[] {
  return [0, 1, 2].map((offset) => {
    const index = DEMO_STEP + offset;
    const rated = state.taskAwaitingRating === index;
    if (state.stepIndex > index || (state.stepIndex === index && rated)) return "done";
    return state.stepIndex === index ? "current" : "todo";
  });
}

// Screens

function render() {
  leaveScreen();
  leaveScreen = () => {};
  relabelTask = null;
  taskOnScreen = false;
  document.title = tr(T.appTitle);

  if (isMobile()) {
    // Phones and tablets: only a short note, nothing is recorded.
    document.body.dataset.step = "mobile";
    header.element.hidden = true;
    content.replaceChildren(renderMobile());
    return;
  }

  const step = steps[state.stepIndex];
  document.body.dataset.step = step.kind; // the CSS uses it (e.g. the task fills the window)
  header.update();

  switch (step.kind) {
    case "welcome":
      return showPage(renderWelcome(startClicked));
    case "background":
      return showPage(...renderQuestionPage(T.backgroundTitle, BACKGROUND, T.next, (answers) => {
        record("background", { answers });
        next();
      }));
    case "task":
      if (state.taskAwaitingRating === state.stepIndex) return showRating(step);
      return showTaskStep(step);
    case "final":
      return showPage(...renderQuestionPage(T.finalTitle, FINAL, T.submit, (answers) => {
        record("final", { answers });
        record("complete", { summary: summarize() });
        next();
      }));
    case "results":
      content.replaceChildren(renderResults(state.results));
      return;
  }
}

/** A normal page in the middle column (with "you continue where you left off" after a reload). */
function showPage(...children: Node[]) {
  const note = showResumeNote && state.stepIndex > 0 ? h("p", { class: "notice", text: tr(T.resumeNote) }) : null;
  content.replaceChildren(h("main", { class: "page" }, note, ...children));
  showResumeNote = false;
}

function startClicked() {
  record("start", {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    startedAt: new Date().toISOString(),
  });
  next();
}

type TaskStep = Extract<Step, { kind: "task" }>;

function showTaskStep(step: TaskStep) {
  const position = step.position;
  const isDemo = position === 0;
  const resumed = state.taskInProgress === state.stepIndex;
  state.taskInProgress = state.stepIndex;
  saveState(state);
  taskOnScreen = true;

  const screen = showTask(content, {
    task: TASKS[step.taskId],
    position,
    label: () => (isDemo ? tr(T.demo) : fill(tr(T.taskN), { n: position })),
    tool: taskTool(state.group, position),
    timeLimitMs: testTimeLimit() ?? config.taskTimeLimitMs,
    resumed,
    tour: isDemo && !state.tourDone,
    onTourEnd: (result) => {
      state.tourDone = true;
      record("tour", { ...result });
    },
    onFinished: (result) => {
      state.taskInProgress = null;
      state.results = state.results.filter((r) => r.position !== position).concat(result);
      if (isDemo) {
        // The demo is recorded as "tutorial" and is not rated.
        record("tutorial", { ...result });
        next();
        return;
      }
      state.taskAwaitingRating = state.stepIndex;
      record(`task-${position}`, { ...result });
      render();
    },
  });
  leaveScreen = screen.cleanup;
  relabelTask = screen.relabel;
}

function showRating(step: TaskStep) {
  const onSubmit = (answers: object) => {
    record(`rating-${step.position}`, { taskId: step.taskId, position: step.position, answers });
    state.taskAwaitingRating = null;
    next();
  };
  showPage(...renderQuestionPage(T.seq, RATING, T.next, onSubmit, { lockUntilAnswered: true }));
}

/** A short summary for quick checks in the spreadsheet (the demo is not counted). */
function summarize() {
  const measured = state.results.filter((r) => r.position > 0);
  const msWith = (tool: string) => measured.find((r) => r.tool === tool)?.ms ?? null;
  return {
    correct: measured.filter((r) => r.correct).length,
    tasks: measured.length,
    msObserver: msWith("observer"),
    msLogs: msWith("logs"),
  };
}

function removeUrlParam(name: string) {
  const url = new URL(location.href);
  url.searchParams.delete(name);
  history.replaceState(null, "", url);
}
