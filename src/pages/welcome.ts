/** The first page: logos, what the experiment is about, and Start. */

import { h, rich } from "../core/dom";
import { tr } from "../core/i18n";
import { icon } from "../core/icons";
import { config } from "../survey/config";
import { isConfigured } from "../survey/submit";
import { T } from "../texts";

export function renderWelcome(onStart: () => void): HTMLElement {
  return h("div", { class: "welcome" },
    ...renderWarnings(),
    renderLogos(),
    h("h1", { text: tr(T.appTitle) }),
    h("p", { class: "lead" }, rich(tr(T.welcomeThesis))),
    h("p", { class: "lead" }, rich(tr(T.welcomeLead))),
    h("p", { class: "lead" }, rich(tr(T.welcomeNote))),
    h("ul", { class: "facts" },
      h("li", {}, icon("tasks", 18), tr(T.factTasks)),
      h("li", {}, icon("clock", 18), tr(T.factTime)),
      h("li", {}, icon("anonymous", 18), tr(T.factAnonymous)),
    ),
    h("button", { class: "primary big", attrs: { type: "button" }, text: tr(T.start), on: { click: onStart } }),
  );
}

/** For me: development mode (no data is sent). For participants: a too narrow window. */
function renderWarnings(): HTMLElement[] {
  const warnings: HTMLElement[] = [];
  if (!isConfigured()) warnings.push(h("p", { class: "notice warning", text: tr(T.devModeWarning) }));
  if (window.innerWidth < config.minWindowWidth) warnings.push(h("p", { class: "notice warning", text: tr(T.narrowWarning) }));
  return warnings;
}

/** FIIT (a light and a dark variant; CSS shows the right one) and ElmObserver. */
function renderLogos(): HTMLElement {
  const fiit = h("a", {
    class: "fiit",
    attrs: { href: "https://www.fiit.stuba.sk/", target: "_blank", rel: "noopener", "aria-label": "STU FIIT" },
  },
    h("img", { class: "for-light", attrs: { src: "logos/fiit.webp", alt: "STU FIIT" } }),
    h("img", { class: "for-dark", attrs: { src: "logos/fiit-dark.webp", alt: "STU FIIT" } }),
  );

  const elmObserver = h("a", {
    attrs: { href: "https://github.com/martinhnatko/elm-observer", target: "_blank", rel: "noopener" },
  },
    h("img", { attrs: { src: "logos/elm-observer.png", alt: "ElmObserver" } }),
  );

  return h("div", { class: "logos" }, fiit, elmObserver);
}
