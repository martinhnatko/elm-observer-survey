/**
 * The one response sent to the Google Form at the end: one row per
 * participant in the form's sheet. Each column is one form question with
 * exactly this name (see docs/SETUP.sk.md).
 */

import type { Answers } from "../form/types";
import type { TaskResult } from "../task/types";
import type { SurveyState } from "./state";

/** The form questions, in order. */
export const COLUMNS = [
  "group",
  "lang",
  "source",
  // About you
  "role",
  "programmingYears",
  "elmExperience",
  "mvuExperience",
  "debugHabits",
  "usedElmObserver",
  // Demo (counter)
  "demo_difficulty",
  // Task 1 (shop) and task 2 (form)
  "task1_tool",
  "task1_result",
  "task1_seconds",
  "task1_difficulty",
  "task2_tool",
  "task2_result",
  "task2_seconds",
  "task2_difficulty",
  // Last questions
  "preferTool",
  "usefulFeatures",
  "wouldUse",
  "liked",
  "improve",
] as const;

export type Column = (typeof COLUMNS)[number];
export type Row = Record<Column, string>;

export function buildRow(state: SurveyState): Row {
  const about = state.background ?? {};
  const final = state.final ?? {};
  return {
    group: String(state.group),
    lang: state.lang,
    source: state.source,
    role: answer(about.role),
    programmingYears: answer(about.programmingYears),
    elmExperience: answer(about.elmExperience),
    mvuExperience: answer(about.mvuExperience),
    debugHabits: answer(about.debugHabits),
    usedElmObserver: answer(about.usedElmObserver),
    demo_difficulty: answer(state.ratings[0]?.seq),
    ...task("task1", state, 1),
    ...task("task2", state, 2),
    preferTool: answer(final.preferTool),
    usefulFeatures: answer(final.usefulFeatures),
    wouldUse: answer(final.wouldUse),
    liked: answer(final.liked),
    improve: answer(final.improve),
  };
}

/** Tool, result, time and difficulty of a measured task (position 1 or 2). */
function task(prefix: "task1" | "task2", state: SurveyState, position: number) {
  const result = state.results.find((r) => r.position === position);
  return {
    [`${prefix}_tool`]: result?.tool === "observer" ? "ElmObserver" : result ? "console" : "",
    [`${prefix}_result`]: result ? resultName(result) : "",
    [`${prefix}_seconds`]: result ? String(Math.round(result.ms / 1000)) : "",
    [`${prefix}_difficulty`]: answer(state.ratings[position]?.seq),
  } as Record<`${typeof prefix}_${"tool" | "result" | "seconds" | "difficulty"}`, string>;
}

/** correct, wrong (a wrong line) or gaveUp. */
function resultName(result: TaskResult): string {
  if (result.outcome === "answered") return result.correct ? "correct" : "wrong";
  return result.outcome;
}

/** An answer as text; several chosen options are joined with ", ". */
function answer(value: Answers[string] | undefined): string {
  if (value === null || value === undefined) return "";
  return Array.isArray(value) ? value.join(", ") : String(value);
}
