# ElmObserver survey

A web experiment about debugging Elm applications with two tools:
**console output with `Debug.log`** and **[ElmObserver](https://github.com/martinhnatko/elm-observer)**,
a debugger that visualises messages and model changes. It is part of a master's
thesis at FIIT STU in Bratislava.

Participants find the bug in small Elm apps: they read a short bug report and
click the line of code that causes it. The design is a crossover (AB/BA): after
an unmeasured demo task with a guided tour (both tools, switchable), two measured
tasks follow, each with one fixed tool. Group 1 solves task 1 with the console
and task 2 with ElmObserver, group 2 the other way round. The group is random.

Recorded: the answers, and the result and time of each task. At the end, one
response per participant goes to a Google Form (one row in its sheet, one
column per value). No personal data is collected.

## Run locally

Node.js 22.12 or newer.

```sh
npm install
npm run dev        # builds the Elm apps, starts Vite
npm test           # production build + Playwright tests (uses installed Chrome)
npm run build      # static site in dist/
```

Useful URL parameters: `?lang=sk|en`, `?g=1|2` (group; random without it), `?src=<channel>`
(recruitment channel, stored with the data), `?reset=1` (start a new session).

## How it works

```
scenarios/*.elm            Elm apps (Browser.sandbox); lines with `-- @bug` are the answers
scripts/build-apps.mjs     compiles each app into public/apps/:
                             <id>.js           the app in a Debug.log wrapper
                                               (scripts/logged-wrapper.mjs),
                                               compiled with ElmObserver: one
                                               build has both tools
                             <id>.source.json  the shown source and the bug lines
scripts/form-entries.mjs   prints the Google Form field IDs for config.ts

src/main.ts                entry of the survey page (index.html)
src/survey/                the flow of the survey and its data
  survey.ts                  screens in order, sending the row at the end, language changes
  design.ts                  demo, task order, groups and their tools
  state.ts                   progress in localStorage
  row.ts                     the participant's row: the form's columns
  submit.ts                  sends the row to the Google Form, retries later
  config.ts                  form IDs, time limit, flags
src/pages/                 header, welcome, question pages, results, phone note
src/form/                  questions and the form renderer
src/task/                  the task screen
  task-screen.ts             phases (intro → running → done) and the result
  guide-pane.ts, code-pane.ts, app-pane.ts, task-bar.ts   its parts
  splash.ts                  the phase title before each phase
  tour.ts, tour-steps.ts     the guided tour (spotlight) and its steps
src/runner/                the iframe (runner.html): app on top, tool below;
                           switching hides one panel, the app keeps its state;
                           lock=1 fixes the tool (measured tasks)
  protocol.ts                how the survey page and the iframe talk
src/tasks/                 bug reports (SK/EN) and loading of the source
src/texts/                 all texts (SK/EN), one file per screen
src/core/                  small helpers: DOM, language, theme, icons, storage
src/styles/                CSS: survey/ for the page, runner/ for the iframe
analysis/                  Python scripts for the collected data
```

The `-- @bug` markers are removed before compiling, so participants see exactly
the code that runs, with the same line numbers.

Setup, deployment and data collection: [docs/SETUP.sk.md](docs/SETUP.sk.md) (Slovak).
The method description for the thesis: [docs/METHOD.sk.md](docs/METHOD.sk.md).
