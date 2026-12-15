/**
 * Before each phase (demo, task 1, task 2), its difficulty, name and tool fill the
 * screen for a moment. A thin bar at the top shows how long it stays;
 * a click hides it sooner.
 */

import { h, rich } from "../core/dom";
import { tr } from "../core/i18n";
import { icon } from "../core/icons";
import type { Labels } from "../core/labels";
import { levelBadge } from "../tasks/level-badge";
import { T } from "../texts";
import type { TaskOptions } from "./types";

/** How long the title stays on the screen. */
const SPLASH_MS = 3500;
/** How long it takes to fade out. */
const FADE_MS = 250;

export interface Splash {
  /** Removes it at once (when the survey leaves the screen). */
  remove(): void;
}

/** Shows the title; calls onEnd when it has gone. */
export function showSplash(options: TaskOptions, labels: Labels, onEnd: () => void): Splash {
  const heading = h("h1");
  const level = h("p", { class: "phase-splash-level" });
  const toolLine = h("p", { class: "phase-splash-tool" });
  labels.add(() => {
    heading.textContent = options.label();
    level.replaceChildren(levelBadge(options.task.level, true));
    toolLine.replaceChildren(...toolDescription(options));
  });

  const element = h("div", {
    class: "phase-splash",
    attrs: { role: "status", "aria-live": "polite" },
    on: { click: () => end() },
  },
    h("div", { class: "phase-splash-bar", attrs: { style: `animation-duration: ${SPLASH_MS}ms` } }),
    h("div", { class: "phase-splash-inner" }, level, heading, toolLine),
  );
  document.body.append(element);

  let ended = false;
  const timeout = window.setTimeout(end, SPLASH_MS);

  function end() {
    if (ended) return;
    ended = true;
    window.clearTimeout(timeout);
    element.classList.add("leaving");
    window.setTimeout(() => {
      element.remove();
      onEnd();
    }, FADE_MS);
  }

  return {
    remove() {
      ended = true;
      window.clearTimeout(timeout);
      element.remove();
    },
  };
}

/** "Tool: ElmObserver", "Tool: console output (Debug.log)", or "You try both tools" in the demo. */
function toolDescription(options: TaskOptions): Node[] {
  if (options.tool === null) {
    return [icon("tutorial", 26), h("span", {}, rich(tr(T.splashDemo)))];
  }
  const name = options.tool === "observer" ? T.splashObserver : T.splashLogs;
  return [
    h("span", { class: "muted", text: tr(T.splashTool) }),
    icon(options.tool, 26),
    h("span", {}, rich(tr(name))),
  ];
}
