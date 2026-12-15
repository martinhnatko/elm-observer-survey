/** The coloured difficulty badge of a task (easy / medium / hard). */

import { h } from "../core/dom";
import { tr } from "../core/i18n";
import { T } from "../texts";
import type { Level } from "./tasks";

const LEVEL_TEXT = { easy: T.levelEasy, medium: T.levelMedium, hard: T.levelHard };

/** Only the level in the header; the large one (phase title) says "Difficulty: easy". */
export function levelBadge(level: Level, large = false): HTMLElement {
  const text = tr(LEVEL_TEXT[level]);
  return large
    ? h("span", { class: `level level-${level} level-large` }, h("span", { class: "level-word", text: tr(T.difficulty) }), " ", text)
    : h("span", { class: `level level-${level}`, text });
}
