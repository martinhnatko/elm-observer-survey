/**
 * Everything about ElmObserver inside the iframe: a clean start, docking
 * its panel in the lower part of the page, the theme, and counting how it
 * is used. ElmObserver itself is not changed; we only add CSS to its
 * shadow DOM and wrap two functions of its runtime object.
 */

import { removeKey, writeText } from "../core/storage";
import type { Theme } from "../core/theme";
import { reportUsageSoon, usage } from "./usage";

/** ElmObserver's runtime object (window.__ELMOBSERVER__), only the parts we use. */
interface ElmObserverRuntime {
  history: unknown[];
  select?: (...args: unknown[]) => unknown;
  continueFromHere?: (...args: unknown[]) => unknown;
}

declare global {
  interface Window {
    __ELMOBSERVER__?: ElmObserverRuntime;
  }
}

// Settings ElmObserver keeps in localStorage. They are removed, so every
// task starts with the same default layout.
const SAVED_SETTINGS = [
  "elmobserver-layout",
  "elmobserver-theme",
  "elmobserver-pause-banner-position",
  "elmobserver-toggle-position",
];

// The panel fills the lower part of the page (below the tool bar). The eye
// button, the height handle and the layout and theme buttons are hidden
// (the survey header switches the theme).
const PANEL_STYLE = `
  .elmobserver-panel { height: calc(100vh - var(--app-h) - var(--bar-h)) !important; border-top: 0 !important; }
  .elmobserver-toggle, .elmobserver-height-resize, .elmobserver-quick-layout, .elmobserver-quick-theme { display: none !important; }
`;

/** Call before the app starts: default settings, with the survey's theme. */
export function resetObserverSettings(theme: Theme): void {
  for (const key of SAVED_SETTINGS) removeKey(key);
  writeText("elmobserver-theme", theme);
}

/** ElmObserver's element; it holds the panel in its shadow DOM. */
export function observerHost(): HTMLElement | null {
  return document.getElementById("elmobserver-root");
}

export function setObserverVisible(visible: boolean): void {
  const host = observerHost();
  if (host) host.style.display = visible ? "" : "none";
}

/** ElmObserver reads its theme from an attribute of its element. */
export function setObserverTheme(theme: Theme): void {
  const host = observerHost();
  if (host) host.dataset.theme = theme;
}

export function messageCount(): number {
  const history = window.__ELMOBSERVER__?.history;
  return Math.max(0, (history?.length ?? 1) - 1); // the first entry is the start, not a message
}

/** If ElmObserver shows an older state, go back to the latest one (so the app is not paused). */
export function backToLatest(): void {
  const eo = window.__ELMOBSERVER__;
  if (eo?.select) eo.select(eo.history.length - 1);
}

/** Counts going back in time and branching, by wrapping two runtime functions. */
export function trackObserverUse(): void {
  const eo = window.__ELMOBSERVER__;
  if (!eo) return;

  const select = eo.select;
  if (select) {
    eo.select = function (this: ElmObserverRuntime, ...args: unknown[]) {
      const index = args[0];
      if (typeof index === "number" && index < this.history.length - 1) usage.pastSelections += 1;
      reportUsageSoon();
      return select.apply(this, args);
    };
  }

  const continueFromHere = eo.continueFromHere;
  if (continueFromHere) {
    eo.continueFromHere = function (this: unknown, ...args: unknown[]) {
      usage.branches += 1;
      reportUsageSoon();
      return continueFromHere.apply(this, args);
    };
  }
}

/**
 * Waits until ElmObserver has drawn its panel, then docks it, opens it,
 * starts counting clicks and keys, and calls done. Gives up after 5 s.
 */
export function prepareObserverPanel(done: () => void, attempt = 0): void {
  const host = observerHost();
  const shadow = host?.shadowRoot;
  const panel = shadow?.querySelector(".elmobserver-panel");
  const toggle = shadow?.querySelector<HTMLElement>(".elmobserver-toggle");

  if (!host || !shadow || !panel || !toggle) {
    if (attempt < 100) window.setTimeout(() => prepareObserverPanel(done, attempt + 1), 50);
    else done();
    return;
  }

  const style = document.createElement("style");
  style.textContent = PANEL_STYLE;
  shadow.appendChild(style);
  if (!panel.classList.contains("open")) toggle.click();

  host.addEventListener("click", () => {
    usage.observerClicks += 1;
    reportUsageSoon();
  });
  host.addEventListener("keydown", () => {
    usage.observerKeys += 1;
    reportUsageSoon();
  });
  done();
}

/** The boxes of parts of ElmObserver's panel, found by CSS selectors. */
export function observerRect(...selectors: string[]): DOMRect[] {
  const shadow = observerHost()?.shadowRoot;
  const rects: DOMRect[] = [];
  for (const selector of selectors) {
    const element = shadow?.querySelector(selector);
    if (element) rects.push(element.getBoundingClientRect());
  }
  return rects;
}
