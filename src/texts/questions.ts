/** Titles of the question pages and the difficulty scale. */

import type { Text } from "../core/i18n";

export const questionsTexts = {
  backgroundTitle: { sk: "O vás", en: "About you" },
  seq: { sk: "Aká náročná bola úloha?", en: "How difficult was the task?" },
  seqLow: { sk: "veľmi ľahká", en: "very easy" },
  seqMid: { sk: "tak akurát", en: "about right" },
  seqHigh: { sk: "veľmi náročná", en: "very difficult" },
  finalTitle: { sk: "Na záver", en: "Finally" },
  submit: { sk: "Odoslať", en: "Submit" },
} satisfies Record<string, Text>;
