/**
 * The questions of the survey. Answers are saved by question id, and option
 * ids are the same in both languages, so the data is easy to analyse.
 */

import { T } from "../texts";
import type { Question } from "./types";

/** A short way to write one answer option: o(id, Slovak, English). */
const o = (id: string, sk: string, en: string) => ({ id, label: { sk, en } });

/** "About you", before the demo. */
export const BACKGROUND: Question[] = [
  {
    kind: "choice",
    id: "role",
    required: true,
    label: { sk: "Čo vás najlepšie opisuje?", en: "What describes you best?" },
    options: [
      o("student", "študent/ka", "student"),
      o("professional", "profesionálny vývojár/ka", "professional developer"),
      o("hobby", "programujem ako hobby", "hobby programmer"),
      o("other", "iné", "other"),
    ],
  },
  {
    kind: "choice",
    id: "programmingYears",
    required: true,
    label: { sk: "Koľko rokov programujete?", en: "How many years have you been programming?" },
    // The ids have no "-", so the sheet does not read them as dates.
    options: [o("under1", "menej ako 1", "less than 1"), o("1to2", "1–2", "1–2"), o("3to5", "3–5", "3–5"), o("6to10", "6–10", "6–10"), o("over10", "viac ako 10", "more than 10")],
  },
  {
    kind: "choice",
    id: "elmExperience",
    required: true,
    label: { sk: "Aké máte skúsenosti s jazykom Elm?", en: "What is your experience with Elm?" },
    options: [
      o("none", "žiadne", "none"),
      o("tried", "skúšal/a som ho (tutoriál, kurz)", "I have tried it (tutorial, course)"),
      o("projects", "školské alebo vlastné projekty", "school or personal projects"),
      o("work", "používam/používal som ho v práci", "I use / used it at work"),
    ],
  },
  {
    kind: "choice",
    id: "mvuExperience",
    required: true,
    label: {
      sk: "Aké máte skúsenosti s architektúrou s centrálnym stavom a správami (MVU / The Elm Architecture, Redux, NgRx, Pinia …)?",
      en: "What is your experience with central-state, message-based architectures (MVU / The Elm Architecture, Redux, NgRx, Pinia …)?",
    },
    options: [o("none", "žiadne", "none"), o("little", "málo", "a little"), o("some", "stredné", "some"), o("much", "veľa", "a lot")],
  },
  {
    kind: "multi",
    id: "debugHabits",
    label: { sk: "Ako zvyčajne ladíte frontendové aplikácie? (viac možností)", en: "How do you usually debug front-end apps? (choose all that apply)" },
    options: [
      o("print", "výpisy do konzoly", "console output"),
      o("breakpoints", "zarážky v IDE", "breakpoints in an IDE"),
      o("devtools", "debuggery a devtools rámcov (Vue DevTools, React DevTools …)", "debuggers and devtools of frameworks (Vue DevTools, React DevTools …)"),
      o("tests", "písaním testov", "by writing tests"),
    ],
  },
  {
    kind: "choice",
    id: "usedElmObserver",
    required: true,
    label: { sk: "Použili ste už niekedy ElmObserver?", en: "Have you used ElmObserver before?" },
    options: [o("no", "nie", "no"), o("yes", "áno", "yes")],
  },
];

/** Shown under the heading T.seq, so the question itself has no label. 1 = very easy, 7 = very difficult. */
export const RATING: Question[] = [
  { kind: "scale", id: "seq", required: true, label: { sk: "", en: "" }, min: 1, max: 7, low: T.seqLow, mid: T.seqMid, high: T.seqHigh },
];

/** The last questions, after both tasks. */
export const FINAL: Question[] = [
  {
    kind: "scale", id: "preferTool", required: true, min: 1, max: 7,
    label: { sk: "Ktorý nástroj vám viac pomohol?", en: "Which tool helped you more?" },
    low: { sk: "konzola", en: "console" },
    mid: { sk: "rovnako", en: "the same" },
    high: { sk: "ElmObserver", en: "ElmObserver" },
  },
  {
    kind: "multi",
    id: "usefulFeatures",
    label: { sk: "Čo z ElmObservera vám pomohlo?", en: "What in ElmObserver helped you?" },
    options: [
      o("messageList", "zoznam správ", "message list"),
      o("messageValue", "vybraná správa", "selected message"),
      o("diff", "zmeny modelu (Diff)", "model changes (Diff)"),
      o("stateTree", "celý model (State)", "whole model (State)"),
      o("timeTravel", "návrat do staršieho stavu", "going back to an older state"),
      o("filter", "filter správ", "message filter"),
    ],
  },
  {
    kind: "scale", id: "wouldUse", required: true, min: 1, max: 7,
    label: { sk: "Použili by ste ElmObserver pri vlastnom Elm projekte?", en: "Would you use ElmObserver in your own Elm project?" },
    low: { sk: "určite nie", en: "definitely not" },
    mid: { sk: "neviem", en: "not sure" },
    high: { sk: "určite áno", en: "definitely yes" },
  },
  // Feedback in the participant's own words (both optional)
  {
    kind: "text",
    id: "liked",
    label: { sk: "Čo vám na ElmObserveri pomohlo alebo sa vám páčilo?", en: "What helped you or what did you like about ElmObserver?" },
    placeholder: { sk: "napr. zoznam správ, Diff, návrat do staršieho stavu…", en: "e.g. the message list, Diff, going back to an older state…" },
  },
  {
    kind: "text",
    id: "improve",
    label: { sk: "Čo bolo mätúce, čo vám chýbalo alebo čo by ste zlepšili?", en: "What was confusing, what was missing, or what would you improve?" },
    placeholder: { sk: "napr. čo ste hľadali a nenašli…", en: "e.g. something you looked for and did not find…" },
  },
];
