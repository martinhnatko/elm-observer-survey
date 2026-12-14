/** Texts used on many screens. */

import type { Text } from "../core/i18n";

export const commonTexts = {
  appTitle: { sk: "Experiment k ladeniu Elm aplikácií", en: "Debugging Elm apps experiment" },
  next: { sk: "Pokračovať", en: "Continue" },
  required: { sk: "Vyplňte, prosím, povinné otázky.", en: "Please answer the required questions." },
  progress: { sk: "Priebeh", en: "Progress" },
  themeLight: { sk: "Svetlý režim", en: "Light mode" },
  themeDark: { sk: "Tmavý režim", en: "Dark mode" },
  resumeNote: { sk: "Pokračujete tam, kde ste skončili.", en: "You continue where you left off." },
} satisfies Record<string, Text>;
