/** Where the parts of the iframe are, for the tour on the survey page. */

import { observerRect } from "./observer";
import type { RunnerTarget } from "./protocol";

export interface RunnerParts {
  appArea: HTMLElement;
  toolBar: HTMLElement;
  toolSwitch: HTMLElement;
  consolePanel: HTMLElement;
}

export function targetRect(target: RunnerTarget, parts: RunnerParts): DOMRect | null {
  switch (target) {
    case "app":
      return parts.appArea.getBoundingClientRect();
    case "toolArea": {
      // The tool bar and everything below it.
      const bar = parts.toolBar.getBoundingClientRect();
      return union([bar, new DOMRect(0, bar.bottom, window.innerWidth, window.innerHeight - bar.bottom)]);
    }
    case "toolSwitch":
      return parts.toolSwitch.getBoundingClientRect();
    case "observerMessages":
      return union(observerRect(".elmobserver-message-pane"));
    case "observerSelected":
      return union(observerRect(".elmobserver-message-heading", "#elmobserver-message-detail"));
    case "observerDiff":
      return union(observerRect(".elmobserver-model-heading", ".elmobserver-model-content"));
    case "console":
      return parts.consolePanel.getBoundingClientRect();
  }
}

/** The smallest box around the visible rectangles (null when none is visible). */
function union(rects: DOMRect[]): DOMRect | null {
  const visible = rects.filter((r) => r.width > 0 && r.height > 0);
  if (visible.length === 0) return null;
  const left = Math.min(...visible.map((r) => r.left));
  const top = Math.min(...visible.map((r) => r.top));
  const right = Math.max(...visible.map((r) => r.right));
  const bottom = Math.max(...visible.map((r) => r.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}
