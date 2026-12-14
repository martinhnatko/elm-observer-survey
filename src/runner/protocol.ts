/**
 * How the survey page and the app iframe (runner.html) talk to each other.
 *
 *   survey → iframe: calls window.surveyRunner (same origin)
 *   iframe → survey: postMessage with a RunnerMessage
 */

import type { Lang } from "../core/i18n";
import type { Tool } from "../survey/design";

/** Who switched the tool: the participant, or the survey (e.g. the tour). */
export type ToolChangeBy = "user" | "survey";

/** Counters of what the participant did in the iframe. */
export interface RunnerUsage {
  appMessages: number;
  observerClicks: number;
  observerKeys: number;
  pastSelections: number;
  branches: number;
  consoleLines: number;
  consoleFilterChanges: number;
  consoleClears: number;
  consoleScrolls: number;
}

export type RunnerMessage =
  | { source: "survey-runner"; type: "ready"; tool: Tool }
  | { source: "survey-runner"; type: "tool"; tool: Tool; by: ToolChangeBy }
  | { source: "survey-runner"; type: "usage"; usage: RunnerUsage }
  | { source: "survey-runner"; type: "error"; message: string };

/** Parts of the iframe the tour can point at. */
export type RunnerTarget =
  | "app"
  | "toolArea"
  | "toolSwitch"
  | "observerMessages"
  | "observerSelected"
  | "observerDiff"
  | "console";

/** What the iframe offers to the survey page as window.surveyRunner. */
export interface SurveyRunner {
  tool(): Tool;
  setTool(tool: Tool, by?: ToolChangeBy): void;
  /** Writes the tool bar again in another language; the app keeps running. */
  setLang(lang: Lang): void;
  /** How many messages the app has received. */
  messageCount(): number;
  /** Where a part is, in the iframe's coordinates. */
  rect(target: RunnerTarget): DOMRect | null;
}
