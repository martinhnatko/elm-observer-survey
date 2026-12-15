/**
 * The note when the time limit is reached. The task does not end: the
 * participant can go on, and the timer counts on below zero.
 */

import { h } from "../core/dom";
import { tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import { T } from "../texts";

export interface TimeUpNote {
  remove(): void;
}

export function showTimeUp(root: HTMLElement, labels: Labels): TimeUpNote {
  const heading = h("h2");
  const text = h("p");
  const keepGoing = h("button", { class: "primary", attrs: { type: "button" }, on: { click: () => remove() } });
  labels.add(() => {
    heading.textContent = tr(T.timeUp);
    text.textContent = tr(T.timeUpText);
    keepGoing.textContent = tr(T.keepGoing);
  });

  const backdrop = h("div", { class: "modal-backdrop" },
    h("div", { class: "modal", attrs: { role: "alertdialog", "aria-modal": "true" } },
      heading,
      text,
      h("div", { class: "modal-actions" }, keepGoing),
    ),
  );
  root.append(backdrop);
  keepGoing.focus();

  function remove() {
    backdrop.remove();
  }

  return { remove };
}
