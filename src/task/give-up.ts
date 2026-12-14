/** The dialog that asks "Really give up this task?". */

import { h } from "../core/dom";
import { tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import { T } from "../texts";

export interface GiveUpDialog {
  remove(): void;
}

/** Shows the dialog over the whole screen. onGiveUp runs only after "Give up". */
export function showGiveUp(root: HTMLElement, labels: Labels, onGiveUp: () => void): GiveUpDialog {
  const heading = h("h2");
  const giveUp = h("button", { class: "danger", attrs: { type: "button" }, on: { click: () => close(onGiveUp) } });
  const keepGoing = h("button", { class: "secondary", attrs: { type: "button" }, on: { click: () => close() } });
  labels.add(() => {
    heading.textContent = tr(T.giveUpConfirm);
    giveUp.textContent = tr(T.giveUp);
    keepGoing.textContent = tr(T.keepGoing);
  });

  const dialog = h("div", { class: "modal", attrs: { role: "alertdialog", "aria-modal": "true" } },
    heading,
    h("div", { class: "modal-actions" }, keepGoing, giveUp),
  );
  const backdrop = h("div", { class: "modal-backdrop" }, dialog);

  // A click outside the dialog or Escape means "keep going".
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") close();
  };
  document.addEventListener("keydown", onKey);

  root.append(backdrop);
  keepGoing.focus(); // the safe choice is the default

  function remove() {
    backdrop.remove();
    document.removeEventListener("keydown", onKey);
  }

  function close(then?: () => void) {
    remove();
    then?.();
  }

  return { remove };
}
