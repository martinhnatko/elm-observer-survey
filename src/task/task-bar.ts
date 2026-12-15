/** The bar above the task: its name, the timer and three buttons (screen guide, restart, give up). */

import { formatDuration, h } from "../core/dom";
import { tr, type Text } from "../core/i18n";
import { icon, type IconName } from "../core/icons";
import type { Labels } from "../core/labels";
import { T } from "../texts";

export interface TaskBarActions {
  onReplayTour(): void;
  onRestart(): void;
  onGiveUp(): void;
}

export interface TaskBar {
  element: HTMLElement;
  /** Shows the three buttons (they are hidden until the task starts). */
  showActions(): void;
  /** Shows the remaining time; red in the last minute. */
  setTimeLeft(ms: number): void;
}

export function createTaskBar(label: () => string, title: Text, labels: Labels, actions: TaskBarActions): TaskBar {
  const timer = h("span", { class: "timer", attrs: { "aria-live": "off" } });
  const replay = actionButton("secondary", "help", T.replayTour, actions.onReplayTour, labels);
  const restart = actionButton("secondary", "restart", T.restartApp, actions.onRestart, labels);
  const giveUp = actionButton("danger", "giveUp", T.giveUp, actions.onGiveUp, labels);

  const labelText = h("span", { class: "muted" });
  const titleText = h("strong");
  labels.add(() => {
    labelText.textContent = label();
    titleText.textContent = tr(title);
  });

  const element = h("div", { class: "task-bar" },
    h("div", { class: "task-title" }, labelText, titleText),
    h("div", { class: "task-actions" }, timer, replay, restart, giveUp),
  );

  return {
    element,
    showActions() {
      replay.hidden = false;
      restart.hidden = false;
      giveUp.hidden = false;
    },
    setTimeLeft(ms) {
      // Past the limit the timer counts on below zero.
      const sign = Math.round(ms / 1000) < 0 ? "−" : "";
      timer.textContent = sign + formatDuration(Math.abs(ms));
      timer.classList.toggle("low", ms < 60000);
    },
  };
}

/** A hidden button with an icon; the text is in a span, so it can change with the language. */
function actionButton(style: string, iconName: IconName, text: Text, onClick: () => void, labels: Labels): HTMLButtonElement {
  const label = h("span");
  labels.add(() => (label.textContent = tr(text)));
  return h("button", { class: style, attrs: { type: "button", hidden: true }, on: { click: onClick } },
    icon(iconName, 15),
    label,
  );
}
