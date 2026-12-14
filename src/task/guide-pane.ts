/**
 * The "Instructions" pane. Before the start it shows a short note and the
 * start button; during the task the bug report and the confirm button.
 */

import { h, rich } from "../core/dom";
import { fill, tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import { T } from "../texts";
import { createPane } from "./pane";
import type { TaskOptions } from "./types";

export interface GuidePane {
  element: HTMLElement;
  startButton: HTMLButtonElement;
  confirmButton: HTMLButtonElement;
  /** Switches from the start note to the bug report. */
  showReport(): void;
  /** Shows the line the participant clicked and enables Confirm. */
  showSelectedLine(line: number): void;
}

export function createGuidePane(options: TaskOptions, labels: Labels, onStart: () => void, onConfirm: () => void): GuidePane {
  const body = h("div", { class: "pane-body guide" });
  const pane = createPane("pane-guide", body);
  labels.add(() => (pane.title.textContent = tr(T.paneGuide)));

  const startButton = h("button", { class: "primary", attrs: { type: "button" }, on: { click: onStart } });
  const confirmButton = h("button", { class: "primary", attrs: { type: "button", disabled: true }, on: { click: onConfirm } });
  const lineLabel = h("p", { class: "selected-line" });
  let selectedLine: number | null = null;
  let showingReport = false;

  labels.add(() => {
    startButton.textContent = tr(options.tool ? T.startTask : T.startDemo);
    confirmButton.textContent = tr(T.confirmLine);
    lineLabel.textContent = selectedLine === null ? tr(T.noLineSelected) : fill(tr(T.selectedLine), { line: selectedLine });
    draw();
  });

  function draw() {
    if (showingReport) {
      body.replaceChildren(
        h("h3", { text: tr(T.bugReport) }),
        h("p", { class: "report" }, rich(tr(options.task.report))),
        h("p", { class: "instruction", text: tr(T.bugInstruction) }),
        h("div", { class: "answer-row" }, lineLabel, confirmButton),
      );
    } else {
      // After a reload: "the task starts again".
      const notice = options.resumed ? [h("p", { class: "notice", text: tr(T.resumedTask) })] : [];
      body.replaceChildren(
        ...notice,
        h("p", {}, rich(tr(beforeStartText(options)))),
        startButton,
      );
    }
  }

  return {
    element: pane.element,
    startButton,
    confirmButton,
    showReport() {
      showingReport = true;
      draw();
    },
    showSelectedLine(line) {
      selectedLine = line;
      lineLabel.textContent = fill(tr(T.selectedLine), { line });
      confirmButton.disabled = false;
    },
  };
}

/** The note before the start: which tool the task uses, or that the demo is not scored. */
function beforeStartText(options: TaskOptions) {
  if (options.tool === "observer") return T.beforeTaskObserver;
  if (options.tool === "logs") return T.beforeTaskLogs;
  return T.beforeDemo;
}
