/** A part of the task screen with a heading, e.g. "SOURCE CODE". */

import { h } from "../core/dom";

export interface Pane {
  element: HTMLElement;
  /** Write the heading text here. */
  title: HTMLElement;
}

export function createPane(id: string, ...content: HTMLElement[]): Pane {
  const title = h("header", { class: "pane-header" });
  const element = h("section", { class: `pane ${id}`, attrs: { id } },
    title,
    h("div", { class: "pane-content" }, ...content),
  );
  return { element, title };
}

/** A blurred layer over a pane, so the code and the app are hidden before the start. */
export function createCover(): HTMLElement {
  return h("div", { class: "pane-cover" });
}
