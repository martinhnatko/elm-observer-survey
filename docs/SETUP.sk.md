# Nastavenie, nasadenie a zber dát

## 1. Google Form na príjem dát (~10 min)

Na konci experimentu (po záverečných otázkach) appka pošle **jednu odpoveď** do Google Formu. V napojenom Google Sheete je tak **jeden riadok na účastníka** a každá otázka formulára je jeden stĺpec. Kto experiment nedokončí, v dátach nebude.

1. Vo svojom Google účte vytvorte nový Google Form, napr. „ElmObserver survey – data“.
2. Pridajte **20 otázok** typu **Krátka odpoveď** (pri `comments` môže byť **Odsek**). Názov každej otázky musí byť **presne** takýto, v tomto poradí:

   | Otázka | Čo do nej appka zapíše |
   |---|---|
   | `group` | skupina: `1` (úloha 1 s konzolou) alebo `2` (úloha 1 s ElmObserverom) |
   | `lang` | jazyk: `sk` / `en` |
   | `source` | kanál z odkazu `?src=` (napr. `fiit`) |
   | `role` | čo vás opisuje: `student`, `professional`, `hobby`, `other` |
   | `programmingYears` | roky programovania: `under1`, `1to2`, `3to5`, `6to10`, `over10` |
   | `elmExperience` | skúsenosti s Elmom: `none`, `tried`, `projects`, `work` |
   | `mvuExperience` | skúsenosti s MVU / Redux: `none`, `little`, `some`, `much` |
   | `debugHabits` | ako ladíte, viac možností oddelených čiarkou: `print`, `breakpoints`, `devtools`, `tests` |
   | `usedElmObserver` | použili ElmObserver: `yes` / `no` |
   | `task1_tool` | nástroj v úlohe 1 (e-shop): `console` / `ElmObserver` |
   | `task1_result` | výsledok: `correct`, `wrong` (zlý riadok), `gaveUp`, `timeout` |
   | `task1_seconds` | čas v sekundách |
   | `task1_difficulty` | náročnosť 1–7 (1 = veľmi ľahká) |
   | `task2_tool`, `task2_result`, `task2_seconds`, `task2_difficulty` | to isté pre úlohu 2 (formulár) |
   | `preferTool` | ktorý nástroj pomohol viac: 1 = konzola … 7 = ElmObserver |
   | `usefulFeatures` | čo z ElmObservera pomohlo, oddelené čiarkou: `messageList`, `messageValue`, `diff`, `stateTree`, `timeTravel`, `filter` |
   | `comments` | čo by zlepšili v ElmObserveri |

   Žiadna otázka nesmie byť povinná.
3. V **Nastaveniach** formulára:
   - *Zbierať e-mailové adresy*: **nie**,
   - *Obmedziť na používateľov organizácie / vyžadovať prihlásenie*: **vypnúť**,
   - *Obmedziť na 1 odpoveď*: **vypnúť** (inak by mohol odpovedať iba jeden človek s Google účtom).
4. Formulár **publikujte** (tlačidlo Publikovať) a v záložke **Odpovede** kliknite na ikonu Sheets, aby sa odpovede ukladali do tabuľky.
5. ID polí doplní pomocný skript. Skopírujte odkaz na formulár (**Odoslať → odkaz**) a spustite:

   ```sh
   node scripts/form-entries.mjs "https://docs.google.com/forms/d/e/…/viewform"
   ```

   Vypíše blok `form: { … }`, ktorým nahradíte blok `form` v [src/survey/config.ts](../src/survey/config.ts). Ak niektorá otázka chýba alebo má iný názov, skript to vypíše.
6. **Overenie:** `npm run dev`, otvorte `http://localhost:5173/?reset=1&src=test` a prejdite celý experiment (úlohy môžete vzdať). Po odoslaní záverečných otázok sa v tabuľke objaví jeden riadok. Upozornenie „Vývojový režim“ na úvodnej stránke po nastavení zmizne.

Aplikácia posiela dáta požiadavkou `fetch(..., { mode: "no-cors" })`. Odpoveď Google sa nedá prečítať, preto odpoveď čaká v `localStorage`, kým požiadavka neprejde (pri výpadku siete sa odošle neskôr). Ak niekto blokuje Google (adblock), jeho dáta neprídu.

Zoznam stĺpcov je v [src/survey/row.ts](../src/survey/row.ts). Čas do správnej odpovede pre analýzu: pri `correct` čas úlohy, inak časový limit 300 s.

## 2. Nasadenie na GitHub Pages

1. Na GitHube vytvorte **verejné** repo `elm-observer-survey` (bez README, bude sa pushovať existujúce).
2. Lokálne:

   ```sh
   cd ~/Projects/elm-observer-survey
   git add -A
   git commit -m "ElmObserver survey"
   git remote add origin git@github.com:martinhnatko/elm-observer-survey.git
   git push -u origin main
   ```
3. V repe: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Workflow [.github/workflows/pages.yml](../.github/workflows/pages.yml) zostaví stránku a nasadí ju. Adresa bude
   `https://martinhnatko.github.io/elm-observer-survey/`.
   Job `test` pustí Playwright testy; ak zlyhá, nasadenie neblokuje.

Verzia ElmObservera je pripnutá v `package.json` (`elm-observer: 0.2.2`). Počas zberu ju nemeňte, aby všetci účastníci mali rovnaký nástroj. Ak by bolo nutné niečo zmeniť, zvýšte `surveyVersion` v `config.ts`. Verzia sa ukladá do stĺpca `version`.

## 3. Odkazy pre účastníkov

Parameter `src` uloží kanál, z ktorého účastník prišiel. Dá sa podľa neho analyzovať zvlášť škola a fórum.

| Kde | Odkaz |
|---|---|
| spolužiaci, FIIT | `…/elm-observer-survey/?src=fiit&lang=sk` |
| Elm Discourse / Slack | `…/elm-observer-survey/?src=discourse&lang=en` |
| pilot | `…/elm-observer-survey/?src=pilot` |

Skupina sa prideľuje náhodne: skupina 1 rieši úlohu 1 s konzolou a úlohu 2 s ElmObserverom, skupina 2 naopak. Odkaz s `&g=1` alebo `&g=2` skupinu určí. Keď je v jednej skupine menej ľudí (počty vidno v stĺpci `group` v tabuľke alebo v `analysis/out/summary.md`), pošlite ďalším ľuďom odkaz s touto skupinou, napr. `…/elm-observer-survey/?src=fiit&lang=sk&g=2`.

Skupina sa určí pri prvom otvorení. Ak už človek experiment rozbehol, odkaz s `g` ju nezmení; nový začiatok vynúti `&reset=1`.

## 4. Odporúčaný harmonogram (do 4. 1.)

| Termín | Krok |
|---|---|
| do 3. 12. | Google Form, push, nasadenie, vlastný prechod v SK aj EN |
| 4.–7. 12. | **pilot** s 1–2 ľuďmi; sledujte, či rozumejú textom, a kontrolujte časy (cieľ ~10 min) |
| 8.–21. 12. | zber: spolužiaci + príspevok na Elm Discourse (kategória *Show and tell* alebo *Request feedback*) |
| 22. 12. | ukončiť zber (vo formulári vypnúť „Prijímať odpovede“) |
| 22.–30. 12. | analýza a písanie kapitoly o vyhodnotení |

Ak pilot ukáže problém v texte úlohy, opravte ho **pred** ostrým zberom a dáta z pilotu do analýzy nezahŕňajte (podľa `src=pilot`).

## 5. Po skončení zberu

1. V `config.ts` nastavte `revealSolutions: true`, pushnite. Účastníci, ktorí sa vrátia na stránku, uvidia riešenia.
2. Stiahnite odpovede: Google Sheet s odpoveďami → **Súbor → Stiahnuť → CSV** → uložte do `analysis/data/responses.csv` (priečinok je v `.gitignore`; dáta nedávajte do verejného repa). Riadky z vlastného testovania (`source = test`) a pilotu (`source = pilot`) predtým v tabuľke zmažte.
3. Analýza:

   ```sh
   python3 -m venv .venv
   .venv/bin/pip install -r analysis/requirements.txt
   .venv/bin/python analysis/analyze.py analysis/data/responses.csv
   ```

   Výsledky sú v `analysis/out/`: `summary.md` (všetky čísla), `results.tex` (tabuľka do práce), `times.pdf` (graf časov s konzolou a s ElmObserverom), CSV tabuľky na ďalšiu prácu.
4. Pred ostrými dátami si skript môžete vyskúšať na vymyslených dátach:

   ```sh
   .venv/bin/python analysis/simulate.py analysis/data/simulated.csv
   .venv/bin/python analysis/analyze.py analysis/data/simulated.csv
   ```

## 6. Úprava úloh

- Kód aplikácií je v `scenarios/`. Riadky, ktoré sa počítajú ako správna odpoveď, majú na konci komentár `-- @bug`. Pri zostavení sa komentár odstráni, číslovanie riadkov ostane.
- Hlásenia o chybách sú v `src/tasks/tasks.ts`, ostatné texty (aj sprievodca) v `src/texts/`, otázky v `src/form/questions.ts`. Poradie úloh a nástroje skupín sú v `src/survey/design.ts`.
- Každý scenár musí byť `Browser.sandbox` (`init`, `update`, `view`). Obal s `Debug.log` je v `scripts/logged-wrapper.mjs`.
- Pri úprave scenára spustite `npm test`. Testy v `tests/scenarios.spec.ts` overujú, že sa chyba v aplikácii naozaj prejaví a že prepínanie nástrojov zachová stav aplikácie.
- Ak sa zmení číslo riadku s chybou, upravte ho aj v `analysis/simulate.py` (`BUG_LINES`) a v `tests/flow.spec.ts`.
- Nová otázka v `src/form/questions.ts` sa do tabuľky nedostane sama: pridajte ju do `COLUMNS` a `buildRow` v `src/survey/row.ts`, vytvorte rovnako pomenovanú otázku vo formulári a znova spustite `scripts/form-entries.mjs`. Pri zmene otázok zvýšte `surveyVersion`.
