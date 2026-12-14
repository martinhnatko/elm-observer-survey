/** The welcome page and the phone note. */

import type { Text } from "../core/i18n";

export const welcomeTexts = {
  welcomeThesis: {
    sk: "Experiment k diplomovej práci „*Interaktívne ladenie aplikácií s architektúrou Model–View–Update*“.",
    en: "An experiment for the master's thesis “*Interactive Debugging of Applications with the Model–View–Update Architecture*”.",
  },
  welcomeLead: {
    sk: "Čaká vás ukážka a potom **2 úlohy**, v ktorých **hľadáte chybu v Elm aplikácii**. Pri jednej použijete ladiaci nástroj **ElmObserver**, pri druhej **výpisy do konzoly**.",
    en: "First a demo, then **2 tasks** in which you **look for a bug in an Elm app**. In one you use the debugger **ElmObserver**, in the other **console output**.",
  },
  welcomeNote: { sk: "Testuje sa **nástroj**, nie **vy**.", en: "The **tool** is being tested, not **you**." },
  factTasks: { sk: "ukážka + 2 krátke úlohy", en: "demo + 2 short tasks" },
  factTime: { sk: "~10 minút", en: "~10 minutes" },
  factAnonymous: { sk: "anonymné", en: "anonymous" },
  start: { sk: "Začať", en: "Start" },
  narrowWarning: {
    sk: "Okno je užšie ako 1200 px. Zväčšite ho, prosím.",
    en: "The window is narrower than 1200 px. Please make it larger.",
  },
  devModeWarning: {
    sk: "Vývojový režim: dáta sa nikam neodosielajú.",
    en: "Development mode: no data is sent.",
  },
  mobileTitle: { sk: "Iba na počítači", en: "Computer only" },
  mobileText: {
    sk: "Experiment sa dá spustiť iba na počítači. Otvorte tento odkaz na počítači.",
    en: "The experiment runs only on a computer. Please open this link on a computer.",
  },
} satisfies Record<string, Text>;
