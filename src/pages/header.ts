/**
 * The header on every screen: the title, the progress (demo, task 1,
 * task 2) and the theme and language switches.
 */

import { h } from "../core/dom";
import { fill, getLang, tr, type Lang } from "../core/i18n";
import { icon } from "../core/icons";
import { applyTheme, savedTheme, saveTheme, type Theme } from "../core/theme";
import { DEMO_TASK, MEASURED_TASKS } from "../survey/design";
import { TASKS, type Level } from "../tasks/tasks";
import { T } from "../texts";

const LEVEL_TEXT = { easy: T.levelEasy, medium: T.levelMedium, hard: T.levelHard };

export type StepStatus = "done" | "current" | "todo";

export interface HeaderOptions {
  /** The status of the demo, task 1 and task 2. */
  statuses: () => StepStatus[];
  onLanguageChange: (lang: Lang) => void;
}

export interface Header {
  element: HTMLElement;
  /** Draws the header again (e.g. after a step or a language change). */
  update(): void;
}

export function createHeader(options: HeaderOptions): Header {
  const element = h("header", { class: "site-header" });
  // The title is created once, so its image does not flicker on update().
  const titleText = h("span");
  const title = h("span", { class: "site-title" }, h("img", { attrs: { src: "favicon.svg", alt: "" } }), titleText);
  let theme: Theme = savedTheme();

  function update() {
    titleText.textContent = tr(T.appTitle);
    element.replaceChildren(
      title,
      renderProgress(options.statuses()),
      h("div", { class: "header-controls" }, renderThemeSwitch(), renderLanguageSwitch()),
    );
  }

  function renderThemeSwitch(): HTMLElement {
    const button = (option: Theme) => {
      const label = tr(option === "light" ? T.themeLight : T.themeDark);
      return h("button", {
        class: option === theme ? "active" : "",
        attrs: { type: "button", "aria-pressed": String(option === theme), "aria-label": label, title: label },
        on: {
          click: () => {
            // Only the header is drawn again; the task iframe follows the theme itself.
            theme = option;
            applyTheme(theme);
            saveTheme(theme);
            update();
          },
        },
      }, icon(option === "light" ? "sun" : "moon", 15));
    };
    return h("div", { class: "lang-switch theme-switch", attrs: { role: "group", "aria-label": "Theme" } },
      button("light"),
      button("dark"),
    );
  }

  function renderLanguageSwitch(): HTMLElement {
    const button = (lang: Lang) => {
      const active = lang === getLang();
      return h("button", {
        class: active ? "active" : "",
        attrs: { type: "button", "aria-pressed": String(active) },
        text: lang.toUpperCase(),
        on: { click: () => (active ? undefined : options.onLanguageChange(lang)) },
      });
    };
    return h("div", { class: "lang-switch", attrs: { role: "group", "aria-label": "Language" } },
      button("sk"),
      button("en"),
    );
  }

  return { element, update };
}

/**
 * Three dots joined by lines: done (with a check), current, or still to do.
 * Each step has a badge with how hard it is (easy, medium, hard).
 */
function renderProgress(statuses: StepStatus[]): HTMLElement {
  const labels = [tr(T.demo), fill(tr(T.taskN), { n: 1 }), fill(tr(T.taskN), { n: 2 })];
  const levels = [DEMO_TASK, ...MEASURED_TASKS].map((id) => TASKS[id].level);
  return h("ol", { class: "progress", attrs: { "aria-label": tr(T.progress) } },
    ...labels.map((label, index) => {
      const status = statuses[index];
      return h("li", { class: status, attrs: { "aria-current": status === "current" ? "step" : undefined } },
        h("span", { class: "dot" }, status === "done" ? icon("check", 12) : null),
        h("span", { class: "label", text: label }),
        levelBadge(levels[index]),
      );
    }),
  );
}

function levelBadge(level: Level): HTMLElement {
  return h("span", { class: `level level-${level}`, text: tr(LEVEL_TEXT[level]) });
}
