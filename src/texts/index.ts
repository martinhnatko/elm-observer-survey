/**
 * All texts of the survey, in Slovak and English. Use them with tr():
 *
 *   tr(T.next) → "Pokračovať" or "Continue"
 *
 * Keep texts short. They are split by screen into the files next to this one.
 */

import type { Text } from "../core/i18n";
import { commonTexts } from "./common";
import { questionsTexts } from "./questions";
import { resultsTexts } from "./results";
import { taskTexts } from "./task";
import { tourTexts } from "./tour";
import { welcomeTexts } from "./welcome";

export const T = {
  ...commonTexts,
  ...welcomeTexts,
  ...questionsTexts,
  ...taskTexts,
  ...tourTexts,
  ...resultsTexts,
};

/** Names of the two debugging tools. */
export const toolName: Record<"logs" | "observer", Text> = {
  logs: { sk: "Konzola", en: "Console" },
  observer: { sk: "ElmObserver", en: "ElmObserver" },
};
