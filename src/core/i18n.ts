/** The current language (Slovak or English) and helpers for texts. */

export type Lang = "sk" | "en";

/** One text in both languages. All texts are in src/texts/. */
export type Text = { sk: string; en: string };

let current: Lang = "en";

export function setLang(lang: Lang): void {
  current = lang;
  document.documentElement.lang = lang;
}

export function getLang(): Lang {
  return current;
}

/** The text in the current language. */
export function tr(text: Text): string {
  return text[current];
}

/** Fills {name} placeholders: fill("Task {n}", { n: 2 }) → "Task 2". */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export function parseLang(value: string | null): Lang | null {
  return value === "sk" || value === "en" ? value : null;
}

/** Slovak for Slovak and Czech browsers, English otherwise. */
export function defaultLang(): Lang {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((lang) => /^(sk|cs)\b/i.test(lang)) ? "sk" : "en";
}
