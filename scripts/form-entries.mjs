// Prints the `form` settings for src/survey/config.ts from a Google Form link.
//
//   node scripts/form-entries.mjs "https://docs.google.com/forms/d/e/…/viewform"
//
// It reads the public form page, finds each question by its name (the
// column names in src/survey/row.ts) and prints its field ID (entry.…).

import { readFileSync } from "node:fs";

const link = process.argv[2];
if (!link || !link.includes("/forms/")) {
  console.error('Usage: node scripts/form-entries.mjs "<Google Form link>"');
  process.exit(1);
}

// The column names, from row.ts
const rowSource = readFileSync(new URL("../src/survey/row.ts", import.meta.url), "utf8");
const listSource = rowSource.slice(rowSource.indexOf("COLUMNS = ["), rowSource.indexOf("] as const"));
const columns = [...listSource.matchAll(/"([^"]+)"/g)].map((match) => match[1]);

// The form page has its questions in FB_PUBLIC_LOAD_DATA_ = [...];
const viewUrl = link.replace(/\/(formResponse|edit)\b.*$/, "/viewform").replace(/\?.*$/, "");
const page = await (await fetch(viewUrl)).text();
const start = page.indexOf("FB_PUBLIC_LOAD_DATA_ = ");
if (start < 0) {
  console.error("No questions found. Is the form published and open to everyone (no sign-in)?");
  process.exit(1);
}
const data = parseFirstJson(page.slice(start + "FB_PUBLIC_LOAD_DATA_ = ".length));
const questions = data[1][1] ?? [];

// Question name → field ID
const found = new Map();
for (const question of questions) {
  const name = String(question[1] ?? "").trim();
  const field = question[4]?.[0]?.[0];
  if (name && field) found.set(name, `entry.${field}`);
}

const missing = columns.filter((column) => !found.has(column));
const extra = [...found.keys()].filter((name) => !columns.includes(name));

console.log("  form: {");
console.log(`    action: "${viewUrl.replace(/\/viewform$/, "/formResponse")}",`);
console.log("    entries: {");
for (const column of columns) console.log(`      ${column}: "${found.get(column) ?? ""}",`);
console.log("    } as Record<string, string>,");
console.log("  },");

if (missing.length) console.error(`\nMissing questions (create them with exactly these names): ${missing.join(", ")}`);
if (extra.length) console.error(`\nQuestions not used by the survey: ${extra.join(", ")}`);
if (missing.length) process.exit(1);

/** Parses the JSON value at the start of the text (ignores what follows it). */
function parseFirstJson(text) {
  let depth = 0;
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inString) {
      if (char === "\\") i++;
      else if (char === '"') inString = false;
    } else if (char === '"') inString = true;
    else if (char === "[" || char === "{") depth++;
    else if (char === "]" || char === "}") {
      depth--;
      if (depth === 0) return JSON.parse(text.slice(0, i + 1));
    }
  }
  throw new Error("Could not read the form data.");
}
