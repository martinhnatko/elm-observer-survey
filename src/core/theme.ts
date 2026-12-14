/**
 * Light or dark colours for the survey, the app iframe and ElmObserver.
 * Both pages read the same localStorage key; the iframe follows changes
 * through the "storage" event.
 */

import { readText, writeText } from "./storage";

export type Theme = "light" | "dark";

const KEY = "elm-observer-survey-theme";

export function parseTheme(value: string | null): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

/** The saved choice, or the system setting when nothing is saved. */
export function savedTheme(): Theme {
  const saved = parseTheme(readText(KEY));
  if (saved) return saved;
  const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  return systemDark ? "dark" : "light";
}

export function saveTheme(theme: Theme): void {
  writeText(KEY, theme);
}

/** The CSS uses :root[data-theme="dark"] for the dark colours. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

/** Calls back when another page of the survey (the parent) changes the theme. */
export function onThemeChange(callback: (theme: Theme) => void): void {
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY) return;
    const theme = parseTheme(event.newValue);
    if (theme) callback(theme);
  });
}
