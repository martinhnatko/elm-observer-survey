/** The dialog when the time limit is reached. */

import { h } from "../core/dom";
import { tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import { T } from "../texts";

export function showTimeUp(root: HTMLElement, labels: Labels, onNext: () => void): void {
  const heading = h("h2");
  const text = h("p");
  const next = h("button", { class: "primary", attrs: { type: "button" }, on: { click: onNext } });
  labels.add(() => {
    heading.textContent = tr(T.timeUp);
    text.textContent = tr(T.timeUpText);
    next.textContent = tr(T.next);
  });

  root.append(
    h("div", { class: "modal-backdrop" },
      h("div", { class: "modal", attrs: { role: "alertdialog", "aria-modal": "true" } }, heading, text, next),
    ),
  );
  next.focus();
}
