/**
 * Builds every scenario app in scenarios/ (Counter.elm, Cart.elm, …):
 *
 *   public/apps/<id>.js           the app inside a wrapper that logs every
 *                                 message and model with Debug.log, compiled
 *                                 with ElmObserver – so one app has both tools
 *   public/apps/<id>.source.json  the code shown to participants and the
 *                                 lines that contain the bug
 *
 * A line that ends with `-- @bug` is a correct answer. The marker is removed
 * before compiling, so participants see exactly the code that runs, and the
 * line numbers stay the same.
 *
 * Every scenario must be a Browser.sandbox app (init, update, view).
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { loggedWrapper } from "./logged-wrapper.mjs";

const root = resolve(import.meta.dirname, "..");
const scenarioDir = join(root, "scenarios");
const elmSourceDir = join(root, "build", "elm-src"); // temporary Elm files
const outputDir = join(root, "public", "apps");
const elmObserver = join(root, "node_modules", ".bin", "elm-observer");

const BUG_MARKER = /\s*-- @bug\b.*$/;

// Start from empty folders.
for (const dir of [elmSourceDir, outputDir]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

const modules = readdirSync(scenarioDir)
  .filter((file) => file.endsWith(".elm"))
  .map((file) => file.slice(0, -".elm".length))
  .sort();
if (modules.length === 0) fail("No scenarios found in scenarios/.");

for (const moduleName of modules) buildScenario(moduleName);

/** Counter → public/apps/counter.js and public/apps/counter.source.json. */
function buildScenario(moduleName) {
  const id = moduleName.toLowerCase();
  const original = readFileSync(join(scenarioDir, `${moduleName}.elm`), "utf8");
  if (!/\bBrowser\.sandbox\b/.test(original)) fail(`${moduleName}.elm must use Browser.sandbox.`);

  const { source, bugLines } = removeBugMarkers(original);
  writeFileSync(join(elmSourceDir, `${moduleName}.elm`), source);
  writeFileSync(join(elmSourceDir, `Logged${moduleName}.elm`), loggedWrapper(moduleName));
  compile(`Logged${moduleName}.elm`, `${id}.js`);

  const info = { module: `Logged${moduleName}`, file: `${moduleName}.elm`, source, bugLines };
  writeFileSync(join(outputDir, `${id}.source.json`), JSON.stringify(info));
  console.log(`built ${moduleName} (bug lines: ${bugLines.join(", ") || "none"})`);
}

/** Removes the `-- @bug` markers and remembers their line numbers (from 1). */
function removeBugMarkers(code) {
  const bugLines = [];
  const lines = code.split("\n").map((line, index) => {
    if (!BUG_MARKER.test(line)) return line;
    bugLines.push(index + 1);
    return line.replace(BUG_MARKER, "");
  });
  return { source: lines.join("\n"), bugLines };
}

/** Runs `elm-observer make` (it works like `elm make`). */
function compile(file, output) {
  const result = spawnSync(
    elmObserver,
    ["make", join(elmSourceDir, file), `--output=${join(outputDir, output)}`],
    { cwd: root, stdio: ["ignore", "ignore", "inherit"] },
  );
  if (result.error) fail(result.error.message);
  if (result.status !== 0) fail(`Compiling ${file} failed.`);
}

function fail(message) {
  console.error(`build-apps: ${message}`);
  process.exit(1);
}
