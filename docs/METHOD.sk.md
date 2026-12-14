# Metodika experimentu (podklad pre kapitolu o vyhodnotení)

Tento text opisuje, ako experiment funguje, aby sa dal prepísať do práce. Zdroje uvedené nižšie si pred citovaním prečítajte. Tu sú iba ako orientácia.

## Hypotéza a jej operacionalizácia

H1 v práci: *Vizualizácia toku správ a zmien modelu v rámci MVU cyklu umožní vývojárom lepšie porozumieť správaniu aplikácie a efektívnejšie identifikovať príčiny chýb v porovnaní s tradičnými ladiacimi prostriedkami.*

Za „tradičný ladiaci prostriedok“ sa považujú výpisy cez `Debug.log`, teda najbežnejší spôsob ladenia v Elme.

„Efektívnejšie identifikovať príčiny chýb“ sa meria ako:

- **H1a – čas:** s ElmObserverom účastníci nájdu riadok s chybou za kratší čas ako s výpismi do konzoly. Toto je hlavné meranie.
- **H1b – správnosť:** s ElmObserverom účastníci nájdu správny riadok častejšie.
- **H1c – náročnosť a hodnotenie:** úlohu s ElmObserverom hodnotia ako ľahšiu (SEQ) a v záverečnej otázke uvedú, že im viac pomohol ElmObserver.

Doplnkovo: užitočné časti ElmObservera, ktoré prispievajú k **RQ1** (aké informácie o behu MVU aplikácie sú pri ladení najdôležitejšie).

## Dizajn

**Crossover AB/BA (vnútrosubjektový dizajn s vyváženým poradím).** Každý účastník rieši dve merané úlohy, jednu s konzolou a druhú s ElmObserverom. Je tak sám sebe kontrolou: rozdiely v skúsenostiach medzi ľuďmi sa v porovnaní nástrojov vyrušia.

- **Ukážka (nemeraná):** úloha Počítadlo so sprievodcom. Sú v nej k dispozícii oba nástroje a dajú sa prepínať. Sprievodca postupne zvýrazní:
  - časti obrazovky: zadanie, zdrojový kód, aplikáciu, prepínač nástroja;
  - časti ElmObservera: zoznam správ (kliknutím na správu sa aplikácia prekreslí do minulého stavu), vybranú správu, zmeny modelu;
  - konzolu.

  Účastník v sprievodcovi dvakrát klikne v aplikácii, aby oba nástroje ukázali skutočné správy. Potom sám nájde chybu v počítadle. Cieľom je, aby každý mal pred meraním s oboma nástrojmi rovnakú skúsenosť.
- **Dve merané úlohy v pevnom poradí:** 1. E-shop, 2. Formulár. Každá má **pevne daný nástroj**, prepínač sa v nej nezobrazuje:

  | Skupina | Úloha 1 (E-shop) | Úloha 2 (Formulár) |
  |---|---|---|
  | 1 | konzola (`Debug.log`) | ElmObserver |
  | 2 | ElmObserver | konzola (`Debug.log`) |

- Každá úloha sa teda rieši s každým nástrojom a každý nástroj je raz prvý a raz druhý. Poradie (učenie sa) a rozdiel v náročnosti úloh pôsobia na oba nástroje rovnako.
- **Pridelenie do skupiny:** náhodné. Odkaz s `?g=1` alebo `?g=2` skupinu určí. Pri malom počte účastníkov sa tak dá dorovnať menšia skupina.

## Prostredie

- Webová aplikácia, ktorá nevyžaduje inštaláciu. Hlavička s prepínačom jazyka a svetlého/tmavého režimu a s priebehom (ukážka, úloha 1, úloha 2) je viditeľná na každej obrazovke.
- Pred každou fázou (ukážka, úloha 1, úloha 2) sa na celú obrazovku na 3,5 s zobrazí jej názov a nástroj, ktorý v nej účastník používa. Kliknutím sa dá skryť skôr.
- Obrazovka úlohy má štyri časti s nadpismi:
  - **Zadanie**: popis chyby a potvrdenie odpovede;
  - **Zdrojový kód**: iba na čítanie, so zvýraznením syntaxe;
  - **Aplikácia**: bežiaca aplikácia;
  - **Ladiaci nástroj**: v ukážke prepínač ElmObserver / konzola, v meraných úlohách názov daného nástroja a jeho panel.
- Aplikácia je skompilovaná **jedenkrát s oboma nástrojmi**: obal okolo `update` vypisuje cez `Debug.log` počiatočný model, každú správu a každý nový model, a celé je skompilované cez ElmObserver 0.2.2. Zobrazený je panel daného nástroja.
- Oba nástroje teda poskytujú **rovnaké informácie** (správy a modely). Líši sa iba ich **reprezentácia**: textový výpis oproti vizualizácii so zoznamom správ, rozdielmi modelu, stromom a cestovaním v čase.
- Konzola je panel v stránke s filtrom a tlačidlom Clear, podobný konzole prehliadača.
- Scenárové aplikácie majú zámerne iný vizuálny štýl ako ElmObserver, aby bolo jasné, čo je aplikácia a čo nástroj.

## Úlohy

Každá aplikácia obsahuje jednu logickú chybu, ktorá sa prejaví v UI. Účastník dostane krátke hlásenie o chybe a klikne v kóde na riadok, ktorý ju spôsobuje.

| Úloha | Riadky | Hlásenie | Príčina |
|---|---|---|---|
| Ukážka: Počítadlo | ~100 | po zmene Label sa počítadlo vynuluje | vetva `SetLabel` nastaví aj `count = 0` |
| 1: E-shop | ~100 | po odstránení produktu zmiznú ostatné a ostane odstránený | vetva `Remove` filtruje s `==` namiesto `/=` |
| 2: Formulár | ~145 | bez newslettera sa nedá zaregistrovať, tlačidlo Sign up ostáva neaktívne | funkcia `validate` vyžaduje skryté pole `frequency` |

Všetky tri aplikácie používajú `Browser.sandbox` (bez `Cmd` a `subscriptions`), aby bol kód čitateľný aj pre začiatočníka. Sekcie kódu majú krátky komentár (MODEL, UPDATE, VIEW).

Na každú úlohu je 5 minút. Účastník ju môže vzdať. Automatické testy (Playwright) overujú, že sa každá chyba naozaj prejaví.

## Merané veličiny

- **Správnosť** (kliknutý riadok patrí medzi riadky s chybou), **čas** od spustenia úlohy po potvrdenie, **výsledok** (zodpovedané / vzdané / vypršal čas).
- **Čas do nájdenia chyby:** čas úlohy pri správnej odpovedi. Pri nesprávnej odpovedi, vzdaní alebo vypršaní času sa započíta časový limit (5 min), teda „chybu nenašiel v limite“.
- **Použitie nástroja:**
  - počet správ aplikácie, kliknutia v ElmObserveri, výbery staršieho stavu;
  - použitie filtra a vymazania konzoly, skrolovanie;
  - reštarty aplikácie, opakované spustenie sprievodcu.
- **Ukážka a sprievodca:**
  - pri ukážke správnosť, čas, prepnutia a podiel času v ElmObserveri;
  - pri sprievodcovi, či ho účastník dokončil alebo preskočil, počet videných krokov a čas.
- **Po každej meranej úlohe:** SEQ – „Aká náročná bola úloha?“ (1 = veľmi ľahká, 4 = tak akurát, 7 = veľmi náročná).
- **Na konci:**
  - „Ktorý nástroj vám viac pomohol?“ (1 = konzola, 7 = ElmObserver);
  - užitočné časti ElmObservera (RQ1);
  - otvorená otázka na zlepšenia.
- **Pozadie účastníka:** rola, roky programovania, skúsenosť s Elmom a s MVU/Redux, zvyčajný spôsob ladenia, či už ElmObserver použil.

Experiment je anonymný: zbierajú sa iba náhodné ID relácie a vyššie uvedené odpovede.

## Analýza

Do hlavnej analýzy sa zahrnú účastníci, ktorí dokončili obe merané úlohy.

- **H1a (čas), crossover test:**
  1. Pre každého účastníka sa vypočíta rozdiel *d* = čas úlohy 1 − čas úlohy 2.
  2. Rozdiely skupiny 1 a skupiny 2 sa porovnajú Mann–Whitneyho testom.
  3. Rozdiel medzi úlohami (a poradím) je v oboch skupinách rovnaký, takže sa takto vyruší. Ostane iba vplyv nástroja.
  4. Odhad efektu nástroja: (medián *d* skupiny 1 − medián *d* skupiny 2) / 2.
  5. Veľkosť efektu: rank-biserial korelácia.
- **Kontrola prenosu (carry-over):** Mann–Whitneyho test súčtu oboch časov medzi skupinami. Pri malej vzorke má nízku silu, uvádza sa iba ako kontrola.
- **H1b (správnosť):** presný McNemarov test na účastníkoch, ktorí našli chybu iba s jedným nástrojom.
- **H1c:**
  - SEQ podľa nástroja, párový Wilcoxonov test;
  - záverečné hodnotenie, jednovýberový Wilcoxonov test oproti strednej hodnote 4.
- **Opisne:**
  - mediány časov podľa nástroja a podľa úlohy;
  - počet účastníkov, ktorí boli rýchlejší s ElmObserverom;
  - ukážka a použitie nástrojov.

Všetky testy sú poradové, takže časový limit ako najhoršia hodnota ich neskresľuje.

Skript `analysis/analyze.py` vytvorí:

- súhrn (`summary.md`);
- tabuľku do LaTeXu (`results.tex`);
- graf `times.pdf`, kde čiara spája čas jedného účastníka s konzolou a s ElmObserverom.

## Obmedzenia (do textu práce)

- **Malá vzorka** a príležitostný výber (spolužiaci, Elm komunita). Štatistická sila je nízka, významný výsledok vyjde iba pri veľkom rozdiele. Výsledky treba chápať ako pilotné či exploratívne a dôraz klásť na veľkosť efektu a opis, nie na p-hodnotu.
- **Iba dve úlohy:** každý nástroj má na účastníka jedno meranie. Rozdiel v náročnosti úloh dizajn vyrovnáva, ale veľký rozdiel (napr. jedna úloha takmer triviálna) zmenšuje citlivosť.
- **Novosť nástroja:** konzolu účastníci poznajú, ElmObserver väčšinou nie. To pôsobí proti ElmObserveru. Ukážka so sprievodcom to čiastočne zmierňuje.
- **Prenos medzi úlohami:** čo sa účastník naučí v prvej úlohe, môže pomôcť v druhej. Vyvážené poradie to rozkladá na oba nástroje rovnako, za predpokladu, že prenos nezávisí od poradia nástrojov.
- **Výpisy boli pripravené vopred** (všetky správy a modely). V praxi by vývojár `Debug.log` pridával postupne, čo je pomalšie, ale cielenejšie.
- **Kód iba na čítanie,** opravu chyby účastník nepíše. Meria sa lokalizácia chyby, nie jej oprava.
- **Efekt očakávania:** účastníci vedia, že ElmObserver je nástroj autora práce. Môže to posunúť hodnotenie v jeho prospech, menej už meraný čas.
- Úlohy sú malé, umelé aplikácie s jednou chybou. Reálne aplikácie sú väčšie.

## Zdroje na overenie pred citovaním

- J. Sauro, J. S. Dumas, „Comparison of three one-question, post-task usability questionnaires“, CHI 2009 – Single Ease Question (SEQ).
