/**
 * The source code with Elm syntax highlighting and line numbers.
 * Once the task runs, a click selects a line (the participant's answer).
 * The colours are in styles/survey/code.css.
 */

import hljs from "highlight.js/lib/core";
import elm from "highlight.js/lib/languages/elm";
import { h } from "../core/dom";

hljs.registerLanguage("elm", elm);

export interface CodeView {
  element: HTMLElement;
  /** Turns clicking on lines on or off. */
  setSelectable(selectable: boolean): void;
  selectedLine(): number | null;
  /** How many times the participant changed the selected line. */
  selectionChanges(): number;
}

/** fileName is read to screen-reader users; onSelect gets the clicked line number (from 1). */
export function createCodeView(fileName: string, source: string, onSelect: (line: number) => void): CodeView {
  let selectable = false;
  let selected: number | null = null;
  let changes = 0;

  const lines = source.replace(/\n$/, "").split("\n");
  const body = h("div", { class: "code-body", attrs: { role: "listbox", "aria-label": fileName } });
  lines.forEach((line, index) => body.append(renderLine(line, index + 1)));

  body.addEventListener("click", (event) => {
    if (!selectable) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(".code-line");
    if (!row) return;
    const number = Number(row.dataset.line);
    if (selected === number) return;

    // Move the highlight from the old line to the new one.
    const old = body.querySelector(".code-line.selected");
    old?.classList.remove("selected");
    old?.setAttribute("aria-selected", "false");
    row.classList.add("selected");
    row.setAttribute("aria-selected", "true");

    selected = number;
    changes += 1;
    onSelect(number);
  });

  const element = h("section", { class: "code-view" }, h("div", { class: "code-scroll hljs" }, body));

  return {
    element,
    setSelectable(value) {
      selectable = value;
      element.classList.toggle("selectable", value);
    },
    selectedLine: () => selected,
    selectionChanges: () => changes,
  };
}

/**
 * One line: its number and the highlighted code. Lines are highlighted one
 * by one, so the scenarios use only `--` comments and one-line strings.
 */
function renderLine(code: string, number: number): HTMLElement {
  const html = code ? hljs.highlight(code, { language: "elm", ignoreIllegals: true }).value : " ";
  return h("div", { class: "code-line", attrs: { "data-line": number, role: "option", "aria-selected": "false" } },
    h("span", { class: "line-number", text: String(number) }),
    h("span", { class: "line-code", html }),
  );
}
