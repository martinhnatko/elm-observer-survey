/** The last page. */

import type { Text } from "../core/i18n";

export const resultsTexts = {
  resultsTitle: { sk: "Ďakujem za účasť na experimente!", en: "Thank you for taking part in the experiment!" },
  resultsTask: { sk: "Úloha", en: "Task" },
  resultsOutcome: { sk: "Výsledok", en: "Result" },
  resultsTool: { sk: "Nástroj", en: "Tool" },
  resultsTime: { sk: "Čas", en: "Time" },
  demoNote: { sk: "ukážka", en: "demo" },
  bothTools: { sk: "oba", en: "both" },
  correct: { sk: "správne", en: "correct" },
  wrong: { sk: "nesprávne", en: "wrong" },
  gaveUp: { sk: "vzdané", en: "gave up" },
  timedOut: { sk: "čas vypršal", en: "time ran out" },
  solutionsTitle: { sk: "Riešenia", en: "Solutions" },
  correctLines: { sk: "Správny riadok", en: "Correct line" },
  share: { sk: "Prosím, pošlite experiment aj ďalším programátorom.", en: "Please send the experiment to other programmers too." },
  copyLink: { sk: "Kopírovať link", en: "Copy link" },
  linkCopied: { sk: "Skopírované!", en: "Copied!" },
  feedbackLink: { sk: "Ďalšia spätná väzba", en: "More feedback" },
} satisfies Record<string, Text>;
