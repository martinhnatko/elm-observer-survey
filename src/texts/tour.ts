/** The guided tour on the task screen. */

import type { Text } from "../core/i18n";

export const tourTexts = {
  tourNext: { sk: "Ďalej", en: "Next" },
  tourBack: { sk: "Späť", en: "Back" },
  tourSkip: { sk: "Preskočiť", en: "Skip" },
  tourDone: { sk: "Hotovo", en: "Done" },
  tourGuide: { sk: "**Zadanie:** popis chyby a potvrdenie odpovede.", en: "**Instructions:** the bug description and where you confirm your answer." },
  tourCode: { sk: "**Zdrojový kód appky:** kliknutím označíte riadok s chybou.", en: "**The app's source code:** click a line to mark the bug." },
  tourApp: { sk: "**Bežiaca appka:** môžete s ňou voľne interagovať.", en: "**The running app:** you can interact with it freely." },
  tourSwitch: {
    sk: "Tu prepínate **ElmObserver** a **konzolu**. V ukážke kedykoľvek, v úlohách je nástroj daný.",
    en: "Switch between **ElmObserver** and the **console** here. Freely in the demo; in the tasks the tool is given.",
  },
  tourToolLocked: { sk: "Ladiaci nástroj tejto úlohy.", en: "The debugging tool of this task." },
  tourMessages: {
    sk: "**ElmObserver:** zoznam správ, ktoré appka dostala. Kliknutím správu vyberiete a appka sa prekreslí do minulého stavu.",
    en: "**ElmObserver:** messages the app received. Click one to select it, and the app is redrawn in that past state.",
  },
  tourSelected: { sk: "**ElmObserver:** obsah vybranej správy.", en: "**ElmObserver:** the selected message." },
  tourDiff: { sk: "**ElmObserver:** čo správa zmenila v modeli.", en: "**ElmObserver:** what the message changed in the model." },
  tourConsole: {
    sk: "**Výpisy do konzoly:** každá správa (`msg`) a model po nej (`model`).",
    en: "**Console output:** every message (`msg`) and the model after it (`model`).",
  },
  tourStart: { sk: "Po sprievodcovi začnete ukážku týmto tlačidlom.", en: "After the guide, start the demo with this button." },
} satisfies Record<string, Text>;
