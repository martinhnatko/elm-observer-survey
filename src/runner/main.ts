/**
 * The page inside the task iframe (runner.html). It runs one scenario app,
 * built with both tools: compiled with ElmObserver, and logging every
 * message and model with Debug.log. The page has three parts:
 *
 *   the app          (top)
 *   the tool bar     ("DEBUGGING TOOL" + switch)
 *   the tool         (ElmObserver's panel or the console panel)
 *
 * Switching only hides one panel, so the app keeps its state.
 *
 *   runner.html?app=cart&module=LoggedCart&tool=logs|observer&lang=sk|en[&lock=1]
 *
 * With lock=1 (the measured tasks) the tool cannot be switched.
 */

import "../styles/runner/index.css";
import { parseLang, setLang } from "../core/i18n";
import { applyTheme, onThemeChange, savedTheme, type Theme } from "../core/theme";
import type { Tool } from "../survey/design";
import { installConsolePanel } from "./console-panel";
import {
  backToLatest,
  messageCount,
  prepareObserverPanel,
  resetObserverSettings,
  setObserverTheme,
  setObserverVisible,
  trackObserverUse,
} from "./observer";
import type { SurveyRunner, ToolChangeBy } from "./protocol";
import { targetRect } from "./targets";
import { createToolBar } from "./tool-bar";
import { post, reportUsage, reportUsageSoon, usage } from "./usage";

declare global {
  interface Window {
    /** The compiled Elm apps (from public/apps/<id>.js). */
    Elm?: Record<string, { init(options: { node: HTMLElement }): unknown }>;
    surveyRunner?: SurveyRunner;
  }
}

const params = new URLSearchParams(location.search);
const appId = params.get("app") ?? "";
const moduleName = params.get("module") ?? "";
const initialTool = params.get("tool");
const locked = params.get("lock") === "1";

setLang(parseLang(params.get("lang")) ?? "en");
applyTheme(savedTheme());

const validParams = /^[a-z]+$/.test(appId) && /^[A-Za-z]+$/.test(moduleName);
if (validParams && (initialTool === "logs" || initialTool === "observer")) {
  start(initialTool);
} else {
  fail("Invalid runner parameters.");
}

function start(firstTool: Tool) {
  let current = firstTool;
  resetObserverSettings(savedTheme());
  onThemeChange(followTheme);
  document.body.classList.add("runner");

  // The three parts of the page
  const appArea = document.createElement("div");
  appArea.id = "app-area";
  const appNode = document.createElement("div");
  appArea.append(appNode);

  const consolePanel = installConsolePanel((counts) => {
    usage.consoleLines = counts.lines;
    usage.consoleFilterChanges = counts.filterChanges;
    usage.consoleClears = counts.clears;
    usage.consoleScrolls = counts.scrolls;
    reportUsageSoon();
  });

  const toolBar = createToolBar(locked, firstTool);
  document.body.prepend(appArea, toolBar.element);
  document.body.append(consolePanel.element);

  // While ElmObserver shows an older state, it blocks clicks on the page in
  // the capture phase on window. This listener is added earlier, so it runs
  // first: the switch keeps working and leaves the older state.
  window.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tool]") : null;
    if (!button || !toolBar.switchElement.contains(button)) return;
    event.stopImmediatePropagation();
    setTool(button.dataset.tool as Tool, "user");
  }, true);

  /** Shows the current tool's panel and hides the other one. */
  function showCurrentTool() {
    document.body.dataset.tool = current;
    toolBar.showActive(current);
    consolePanel.setVisible(current === "logs");
    setObserverVisible(current === "observer");
  }

  function setTool(tool: Tool, by: ToolChangeBy = "survey") {
    if (tool === current || locked) return;
    // Leaving ElmObserver in an older state: go back to the latest one,
    // so the app is not paused behind the console.
    if (current === "observer") backToLatest();
    current = tool;
    showCurrentTool();
    post({ source: "survey-runner", type: "tool", tool, by });
  }

  window.surveyRunner = {
    tool: () => current,
    setTool,
    setLang: (lang) => {
      setLang(lang);
      toolBar.writeLabels();
    },
    messageCount,
    rect: (target) =>
      targetRect(target, { appArea, toolBar: toolBar.element, toolSwitch: toolBar.switchElement, consolePanel: consolePanel.element }),
  };

  countAppMessages();
  loadApp(appNode, () => {
    showCurrentTool();
    post({ source: "survey-runner", type: "ready", tool: current });
    reportUsage();
  });
  showCurrentTool();
  window.setInterval(reportUsage, 1000);
}

/** Loads public/apps/<id>.js, starts the Elm app, and calls onReady when ElmObserver is ready. */
function loadApp(node: HTMLElement, onReady: () => void) {
  const script = document.createElement("script");
  script.src = `apps/${appId}.js`;
  script.onload = () => {
    const program = window.Elm?.[moduleName];
    if (!program) return fail(`Elm module ${moduleName} not found.`);
    trackObserverUse();
    program.init({ node });
    prepareObserverPanel(onReady);
  };
  script.onerror = () => fail(`Could not load ${script.src}.`);
  document.head.appendChild(script);
}

/** Every "msg: …" line that Debug.log prints is one message the app received. */
function countAppMessages() {
  const log = console.log;
  console.log = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].startsWith("msg: ")) {
      usage.appMessages += 1;
      reportUsageSoon();
    }
    log(...args);
  };
}

/** Follows the theme the participant picks in the survey header. */
function followTheme(theme: Theme) {
  applyTheme(theme);
  setObserverTheme(theme);
}

function fail(message: string) {
  document.body.textContent = message;
  post({ source: "survey-runner", type: "error", message });
}
