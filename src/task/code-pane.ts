/** The "Source code" pane: the app's code, where the participant clicks the line with the bug. */

import { tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import type { ScenarioSource } from "../tasks/source";
import { T } from "../texts";
import { createCodeView, type CodeView } from "./code-view";
import { createCover, createPane } from "./pane";

export interface CodePane {
  element: HTMLElement;
  cover: HTMLElement;
  code: CodeView;
}

export function createCodePane(source: ScenarioSource, labels: Labels, onSelect: (line: number) => void): CodePane {
  const code = createCodeView(source.file, source.source, onSelect);
  const cover = createCover();
  const pane = createPane("pane-code", code.element, cover);
  labels.add(() => (pane.title.textContent = tr(T.paneCode)));
  return { element: pane.element, cover, code };
}
