/**
 * The three tasks. Each has a short bug report; the participant clicks the
 * line that causes the bug. The correct lines come from `-- @bug` markers
 * in scenarios/*.elm (see scripts/build-apps.mjs).
 */

import type { Text } from "../core/i18n";

export type TaskId = "counter" | "cart" | "form";

/** How hard a task is; shown as a coloured badge in the progress. */
export type Level = "easy" | "medium" | "hard";

export interface TaskDef {
  id: TaskId;
  title: Text;
  level: Level;
  /** What the "user" reports; shown when the task starts. */
  report: Text;
  /** Shown on the results page only when config.revealSolutions is true. */
  solution: Text;
}

export const TASKS: Record<TaskId, TaskDef> = {
  counter: {
    id: "counter",
    title: { sk: "Počítadlo", en: "Counter" },
    level: "easy",
    report: {
      sk: "Keď zmeníte **Label**, počítadlo sa vynuluje.",
      en: "Changing the **Label** resets the counter to 0.",
    },
    solution: {
      sk: "Vetva `SetLabel` okrem `label` nastaví aj `count = 0`.",
      en: "The `SetLabel` branch sets `count = 0` besides `label`.",
    },
  },

  cart: {
    id: "cart",
    level: "medium",
    title: { sk: "E-shop", en: "Shop" },
    report: {
      sk: "Zákazník má v košíku viac produktov a jeden odstráni (Remove). Ostatné produkty zmiznú a v košíku ostane práve ten odstránený.",
      en: "A customer has several products in the cart and removes one (Remove). The other products disappear and only the removed one stays.",
    },
    solution: {
      sk: "Vetva `Remove` filtruje s `==` namiesto `/=`, takže v košíku nechá iba odstraňovaný produkt.",
      en: "The `Remove` branch filters with `==` instead of `/=`, so it keeps only the product being removed.",
    },
  },

  form: {
    id: "form",
    level: "hard",
    title: { sk: "Formulár", en: "Sign-up form" },
    report: {
      sk: "Kto nechce newsletter, nedokáže sa zaregistrovať. Tlačidlo **Sign up** ostáva neaktívne, hoci je meno vyplnené.",
      en: "Users who do not want the newsletter cannot sign up. **Sign up** stays disabled although the name is filled in.",
    },
    solution: {
      sk: "Funkcia `validate` vyžaduje `frequency` vždy, aj keď je newsletter vypnutý a pole skryté. Správne: `if model.newsletter && model.frequency == \"\" then`.",
      en: "The `validate` function always requires `frequency`, even when the newsletter is off and the field is hidden. Correct: `if model.newsletter && model.frequency == \"\" then`.",
    },
  },
};
