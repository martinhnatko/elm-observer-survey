/**
 * The participant's progress. It is saved in localStorage after every
 * change, so a reload continues where the participant was.
 */

import { defaultLang, parseLang, type Lang } from "../core/i18n";
import { readJson, removeKey, writeJson } from "../core/storage";
import type { Answers } from "../form/types";
import type { TaskResult } from "../task/types";
import { parseGroup, randomGroup, type Group } from "./design";

export interface SurveyState {
  v: 5;
  /** A random id of this participant's run (not sent). */
  session: string;
  group: Group;
  lang: Lang;
  /** Where the link was shared (?src=…), e.g. "fiit". */
  source: string;
  /** Index into buildSteps(). */
  stepIndex: number;
  /** Answers to "about you" and to the last questions; null until answered. */
  background: Answers | null;
  final: Answers | null;
  /** The difficulty rating of each measured task, by position (1, 2). */
  ratings: Record<number, Answers>;
  tourDone: boolean;
  /** Finished tasks, the demo (position 0) included. */
  results: TaskResult[];
  /** The step of the task on screen; if it is set after a reload, the task was interrupted. */
  taskInProgress: number | null;
  /** The step of a finished task whose difficulty is not rated yet. */
  taskAwaitingRating: number | null;
}

const STATE_KEY = "elm-observer-survey-state-v5";

export function newState(params: URLSearchParams): SurveyState {
  return {
    v: 5,
    session: crypto.randomUUID(),
    group: parseGroup(params.get("g")) ?? randomGroup(),
    lang: parseLang(params.get("lang")) ?? defaultLang(),
    source: cleanSource(params.get("src")),
    stepIndex: 0,
    background: null,
    final: null,
    ratings: {},
    tourDone: false,
    results: [],
    taskInProgress: null,
    taskAwaitingRating: null,
  };
}

/** The saved progress, or null when there is none (or it is from an older version). */
export function loadState(): SurveyState | null {
  const saved = readJson<SurveyState>(STATE_KEY);
  if (saved && saved.v === 5 && typeof saved.session === "string") return saved;
  return null;
}

export function saveState(state: SurveyState): void {
  writeJson(STATE_KEY, state);
}

export function clearState(): void {
  removeKey(STATE_KEY);
}

/** Only letters, digits, "_" and "-", at most 40 characters. */
export function cleanSource(value: string | null): string {
  return (value ?? "").replace(/[^\w-]/g, "").slice(0, 40);
}
