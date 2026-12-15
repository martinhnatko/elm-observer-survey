/** The task screen. */

import type { Text } from "../core/i18n";

export const taskTexts = {
  demo: { sk: "Ukážka", en: "Demo" },
  taskN: { sk: "Úloha {n}", en: "Task {n}" },
  levelEasy: { sk: "ľahká", en: "easy" },
  levelMedium: { sk: "stredná", en: "medium" },
  levelHard: { sk: "ťažká", en: "hard" },
  difficulty: { sk: "Obtiažnosť:", en: "Difficulty:" },
  paneGuide: { sk: "Zadanie", en: "Instructions" },
  paneCode: { sk: "Zdrojový kód", en: "Source code" },
  paneApp: { sk: "Aplikácia", en: "App" },
  paneTool: { sk: "Ladiaci nástroj", en: "Debugging tool" },
  bugReport: { sk: "Chyba", en: "Bug" },
  bugInstruction: {
    sk: "Kliknite v kóde na riadok, ktorý chybu spôsobuje, a potvrďte.",
    en: "Click the line in the code that causes the bug, and confirm.",
  },
  selectedLine: { sk: "Vybraný riadok: {line}", en: "Selected line: {line}" },
  noLineSelected: { sk: "Žiadny riadok nie je vybraný.", en: "No line selected." },
  confirmLine: { sk: "Potvrdiť", en: "Confirm" },
  restartApp: { sk: "Reštartovať appku", en: "Restart app" },
  giveUp: { sk: "Vzdať sa", en: "Give up" },
  giveUpConfirm: { sk: "Naozaj vzdať túto úlohu?", en: "Really give up this task?" },
  keepGoing: { sk: "Pokračovať v úlohe", en: "Keep going" },
  timeUp: { sk: "Čas vypršal", en: "Time is up" },
  timeUpText: { sk: "Úlohu môžete dokončiť, čas sa bude počítať ďalej.", en: "You can still finish the task; the clock keeps running." },
  replayTour: { sk: "Návod k obrazovke", en: "Screen guide" },
  startTask: { sk: "Začať úlohu", en: "Start task" },
  startDemo: { sk: "Začať ukážku", en: "Start demo" },
  beforeDemo: {
    sk: "Ukážka sa nehodnotí. Vyskúšajte si oba nástroje, môžete ich kedykoľvek prepnúť.",
    en: "The demo is not scored. Try both tools, you can switch them at any time.",
  },
  beforeTaskObserver: {
    sk: "Máte 5 minút. V tejto úlohe používate **ElmObserver**.",
    en: "You have 5 minutes. In this task you use **ElmObserver**.",
  },
  beforeTaskLogs: {
    sk: "Máte 5 minút. V tejto úlohe používate **výpisy do konzoly** (`Debug.log`).",
    en: "You have 5 minutes. In this task you use **console output** (`Debug.log`).",
  },
  resumedTask: {
    sk: "Stránka sa znovu načítala, úloha začína odznova.",
    en: "The page was reloaded, the task starts again.",
  },
  splashTool: { sk: "Nástroj:", en: "Tool:" },
  splashObserver: { sk: "**ElmObserver**", en: "**ElmObserver**" },
  splashLogs: { sk: "**výpisy do konzoly** (`Debug.log`)", en: "**console output** (`Debug.log`)" },
  splashDemo: { sk: "Vyskúšate si **oba nástroje**: ElmObserver aj výpisy do konzoly.", en: "You try **both tools**: ElmObserver and console output." },
} satisfies Record<string, Text>;
