# Nastavenie, nasadenie a zber dát

## 1. Google Form na príjem dát (~5 min)

1. Vo svojom Google účte (školskom alebo súkromnom) vytvorte nový Google Form, napr. „ElmObserver survey – data“.
2. Pridajte **4 otázky** typu **Odsek** (Paragraph). Názvy musia byť presne takéto, lebo podľa nich analytický skript hľadá stĺpce:
   - `session`
   - `step`
   - `payload`
   - `version`

   Žiadna otázka nesmie byť povinná.
3. V **Nastaveniach** formulára:
   - *Zbierať e-mailové adresy*: **nie**,
   - *Obmedziť na používateľov organizácie / vyžadovať prihlásenie*: **vypnúť**,
   - *Obmedziť na 1 odpoveď*: **vypnúť** (jeden účastník posiela viac záznamov).
4. Zistite ID formulára a polí:
   - ⋮ → **Získať predvyplnený odkaz** (Get pre-filled link),
   - do polí napíšte `a`, `b`, `c`, `d` → **Získať odkaz** → **Kopírovať odkaz**.
   - Odkaz vyzerá takto:
     `https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.111=a&entry.222=b&entry.333=c&entry.444=d`
5. Vyplňte [src/survey/config.ts](../src/survey/config.ts):

   ```ts
   form: {
     action: "https://docs.google.com/forms/d/e/1FAIpQL.../formResponse", // viewform → formResponse
     entries: {
       session: "entry.111",
       step: "entry.222",
       payload: "entry.333",
       version: "entry.444",
     },
   },
   ```
6. V záložke **Odpovede** kliknite na ikonu Sheets, aby sa odpovede ukladali aj do tabuľky.
7. **Overenie:** `npm run dev`, otvorte `http://localhost:5173/?reset=1`, prejdite úvod a pozadie. Do minúty by sa vo formulári mali objaviť riadky `start` a `background`. Upozornenie „Vývojový režim“ na úvodnej stránke po nastavení zmizne.

Aplikácia posiela dáta požiadavkou `fetch(..., { mode: "no-cors" })`. Odpoveď Google sa nedá prečítať, preto záznamy čakajú v `localStorage`, kým požiadavka neprejde (pri výpadku siete sa odošlú neskôr). Ak niekto blokuje Google (adblock), jeho dáta neprídu.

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

Verzia ElmObservera je pripnutá v `package.json` (`elm-observer: 0.2.2`). Počas zberu ju nemeňte, aby všetci účastníci mali rovnaký nástroj. Ak by bolo nutné niečo zmeniť, zvýšte `surveyVersion` v `config.ts`. Verzia sa ukladá ku každému záznamu.

## 3. Odkazy pre účastníkov

Parameter `src` uloží kanál, z ktorého účastník prišiel. Dá sa podľa neho analyzovať zvlášť škola a fórum.

| Kde | Odkaz |
|---|---|
| spolužiaci, FIIT | `…/elm-observer-survey/?src=fiit&lang=sk` |
| Elm Discourse / Slack | `…/elm-observer-survey/?src=discourse&lang=en` |
| pilot | `…/elm-observer-survey/?src=pilot` |

Skupina sa prideľuje náhodne: skupina 1 rieši úlohu 1 s konzolou a úlohu 2 s ElmObserverom, skupina 2 naopak. Odkaz s `&g=1` alebo `&g=2` skupinu určí. Keď je v jednej skupine menej ľudí (počty vidno v `analysis/out/summary.md` alebo v stĺpci `group` záznamov `start`), pošlite ďalším ľuďom odkaz s touto skupinou, napr. `…/elm-observer-survey/?src=fiit&lang=sk&g=2`.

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
2. Stiahnite odpovede: Google Sheet → **Súbor → Stiahnuť → CSV** → uložte do `analysis/data/responses.csv` (priečinok je v `.gitignore`; dáta nedávajte do verejného repa).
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
