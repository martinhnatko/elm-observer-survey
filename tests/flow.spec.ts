/**
 * Goes through the whole survey as a participant and checks the records
 * sent to the (mocked) Google Form.
 */

import { expect, test, type Page } from "@playwright/test";
import { config } from "../src/survey/config";

const FORM = "https://forms.test/formResponse";

// Field names as the app sends them: the Google Form entry IDs from config.ts.
const STEP_FIELD = config.form.entries.step || "step";
const PAYLOAD_FIELD = config.form.entries.payload || "payload";

interface Sent {
  step: string;
  payload: Record<string, any>;
}

async function setup(page: Page, timeLimitMs = 120_000): Promise<Sent[]> {
  const sent: Sent[] = [];
  await page.addInitScript(([form, limit]) => {
    (window as any).__SURVEY_TEST_FORM__ = form;
    (window as any).__SURVEY_TEST_TIME_LIMIT__ = limit;
  }, [FORM, timeLimitMs] as const);
  await page.route(`${FORM}**`, async (route) => {
    const body = new URLSearchParams(route.request().postData() ?? "");
    sent.push({ step: body.get(STEP_FIELD) ?? "", payload: JSON.parse(body.get(PAYLOAD_FIELD) ?? "{}") });
    await route.fulfill({ status: 200, body: "" });
  });
  return sent;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const app = (page: Page) => page.frameLocator("iframe.app-frame");

async function answerAll(page: Page) {
  // First option of every radio group / scale; nothing in optional fields.
  const names = await page.locator('form.questions input[type="radio"]').evaluateAll((inputs) =>
    [...new Set(inputs.map((i) => (i as HTMLInputElement).name))],
  );
  for (const name of names) await page.locator(`input[name="${name}"]`).first().check();
}

async function startTask(page: Page, label: string) {
  await button(page, label).click();
  await expect(page.locator(".timer")).not.toBeEmpty();
}

async function answer(page: Page, line: number, confirmLabel: string) {
  await page.locator(`.code-line[data-line="${line}"]`).click();
  await button(page, confirmLabel).click();
}

const progress = (page: Page) => page.locator(".progress li");
const langButton = (page: Page, name: string) => page.locator(".site-header .lang-switch:not(.theme-switch) button", { hasText: name });

test("group 1: tour and tutorial, console task, ElmObserver task", async ({ page }) => {
  const sent = await setup(page);
  await page.goto("./?reset=1&g=1&lang=en&src=test");

  await expect(progress(page)).toHaveText(["Demo", "Task 1", "Task 2"]);
  await expect(page.locator(".facts li")).toHaveText(["demo + 2 short tasks", "~10 minutes", "anonymous"]);
  await button(page, "Start").click();
  await answerAll(page);
  await button(page, "Continue").click();

  // Each phase starts with its name and tool on the whole screen.
  const splash = page.locator(".phase-splash");
  await expect(splash.locator("h1")).toHaveText("Demo");
  await expect(splash).toContainText("You try both tools");
  await expect(splash).toHaveCount(0);
  await expect(page.locator(".pane-code .pane-header")).toHaveText("Source code");

  // Tour: Next is the only action (Start demo is disabled); the tour
  // itself sends two messages, so the tools show something.
  const next = page.locator(".tour-actions button.primary");
  await expect(button(page, "Start demo")).toBeDisabled();
  await next.click();
  await next.click();
  await expect(app(page).getByText("Clicks: 2")).toBeVisible();
  for (let i = 0; i < 5; i++) await next.click();
  await expect(app(page).locator("#console-panel")).toBeVisible();
  await expect(page.locator(".tour-text strong")).toHaveText("Console output:");
  await next.click();
  await button(page, "Done").click();
  await expect(page.locator(".tour")).toHaveCount(0);
  await expect(button(page, "Start demo")).toBeEnabled();

  // Tutorial (counter): starts with ElmObserver, can switch; the header stays.
  await expect(page.locator(".site-header")).toBeVisible();
  await expect(progress(page).nth(0)).toHaveClass("current");
  await startTask(page, "Start demo");
  await expect(app(page).locator('.tool-switch [aria-pressed="true"]')).toHaveText("ElmObserver");

  // Changing the language during the task keeps it running: same app state,
  // same ElmObserver history, only the texts change.
  await app(page).getByRole("button", { name: "+" }).click();
  await expect(app(page).getByText("Clicks: 1")).toBeVisible();
  await langButton(page, "SK").click();
  await expect(page.locator(".guide h3")).toHaveText("Chyba");
  await expect(page.locator(".task-title")).toContainText("Ukážka");
  await expect(progress(page).nth(0)).toHaveText("Ukážka");
  await expect(app(page).locator(".tool-bar-title")).toHaveText("Ladiaci nástroj");
  await expect(app(page).getByRole("button", { name: "Konzola (Debug.log)" })).toBeVisible();
  await expect(app(page).getByText("Clicks: 1")).toBeVisible();
  expect(await app(page).locator("body").evaluate(() => window.__ELMOBSERVER__?.history.length)).toBe(2);
  await expect(page.getByText("Stránka sa znovu načítala")).toHaveCount(0);
  await langButton(page, "EN").click();
  await expect(page.locator(".guide h3")).toHaveText("Bug");
  await app(page).getByRole("button", { name: "Console (Debug.log)" }).click();
  await answer(page, 68, "Confirm");

  // Task 1 (shop): the console, fixed. No rating after the tutorial.
  await expect(progress(page).nth(0)).toHaveClass("done");
  await expect(progress(page).nth(1)).toHaveClass("current");
  await expect(splash.locator("h1")).toHaveText("Task 1");
  await expect(splash).toContainText("Tool:console output (Debug.log)");
  await startTask(page, "Start task");
  await expect(app(page).locator(".tool-switch.locked")).toHaveText("Console (Debug.log)");
  await expect(app(page).locator(".tool-switch button")).toHaveCount(0);
  await answer(page, 48, "Confirm");
  await expect(page.getByRole("heading", { name: "How difficult was the task?" })).toBeVisible();
  await expect(page.locator(".scale-ends")).toContainText("about right");
  await expect(progress(page).nth(1)).toHaveClass("done");
  await expect(button(page, "Continue")).toBeDisabled();
  await answerAll(page);
  await expect(button(page, "Continue")).toBeEnabled();
  await button(page, "Continue").click();

  // Task 2 (form): ElmObserver, fixed; wrong line. A click hides the title sooner.
  await expect(splash).toContainText("Tool:ElmObserver");
  await splash.click();
  await expect(splash).toHaveCount(0);
  await startTask(page, "Start task");
  await expect(app(page).locator(".tool-switch.locked")).toHaveText("ElmObserver");
  await answer(page, 1, "Confirm");
  await answerAll(page);
  await button(page, "Continue").click();

  await answerAll(page);
  await button(page, "Submit").click();
  await expect(page.getByRole("heading", { name: "Thank you for taking part in the experiment!" })).toBeVisible();
  // The demo is in the table too, greyed out.
  await expect(page.locator("table.results tbody tr")).toHaveCount(3);
  await expect(page.locator("table.results tbody tr").first()).toHaveClass("demo");
  await expect(page.locator("table.results tbody tr").first().locator("td").first()).toHaveText("Counter (demo)");
  await expect(page.locator("table.results tbody tr").first().locator("td").nth(2)).toHaveText("both");
  await expect(button(page, "Copy link")).toHaveCSS("animation-name", "share-dance");
  // The button never stops moving, so Playwright's "stable" check would wait forever.
  await button(page, "Copy link").click({ force: true });
  await expect(page.locator("button.share-link")).toHaveCSS("animation-name", "none");
  await expect(page.getByText("Copy my data")).toHaveCount(0);
  await expect(page.locator(".progress li.done")).toHaveCount(3);

  await expect.poll(() => sent.map((s) => s.step)).toEqual([
    "start", "background", "tour", "tutorial",
    "task-1", "rating-1", "task-2", "rating-2",
    "final", "complete",
  ]);

  const record = (step: string) => sent.find((s) => s.step === step)!.payload;
  expect(record("start")).toMatchObject({ group: 1, source: "test" });
  expect(record("tour")).toMatchObject({ completed: true, seen: 9 });
  const tutorial = record("tutorial");
  expect(tutorial).toMatchObject({ taskId: "counter", position: 0, tool: null, startTool: "observer", line: 68, correct: true, switches: 1 });
  expect(tutorial.toolLog.map((e: any) => [e.tool, e.by])).toEqual([["observer", "start"], ["logs", "user"]]);
  // The tour's two messages do not count; the fresh app started with none
  // (the one click during the task may not be reported yet: usage comes with a delay).
  expect(tutorial.usage.appMessages ?? 0).toBeLessThanOrEqual(1);
  expect(tutorial.lang).toBe("en");
  expect(record("task-1")).toMatchObject({ taskId: "cart", position: 1, tool: "logs", line: 48, correct: true, outcome: "answered", switches: 0 });
  expect(record("task-2")).toMatchObject({ taskId: "form", position: 2, tool: "observer", line: 1, correct: false });
  expect(record("rating-1").answers).toEqual({ seq: 1 });
  expect(record("final").answers).toMatchObject({ preferTool: 1, usefulFeatures: [], comments: "" });
  expect(record("complete").summary).toMatchObject({ correct: 1, tasks: 2 });

  // Row 0 is the demo (checked above); then the two measured tasks.
  const rows = page.locator("table.results tbody tr");
  await expect(rows.nth(1)).toContainText("correct");
  await expect(rows.nth(1)).toContainText("Console");
  await expect(rows.nth(2)).toContainText("ElmObserver");
  await expect(rows.nth(1)).not.toHaveClass("demo");
});

test("group 2: Slovak, skipped tour, reload during a task, time limit", async ({ page }) => {
  const sent = await setup(page, 4000);
  await page.goto("./?reset=1&g=2&lang=sk");

  await button(page, "Začať").click();
  await answerAll(page);
  await button(page, "Pokračovať").click();
  await button(page, "Preskočiť").click();
  await startTask(page, "Začať ukážku");
  await button(page, "Vzdať sa").click();
  // "Pokračovať v úlohe" closes the dialog and the task goes on.
  const giveUpDialog = page.getByRole("alertdialog");
  await giveUpDialog.getByRole("button", { name: "Pokračovať v úlohe" }).click();
  await expect(giveUpDialog).toHaveCount(0);
  await button(page, "Vzdať sa").click();
  // The dialog's backdrop covers the whole window.
  expect(await page.locator(".modal-backdrop").boundingBox()).toEqual({ x: 0, y: 0, width: 1440, height: 900 });
  await giveUpDialog.getByRole("button", { name: "Vzdať sa" }).click();

  // Task 1 uses ElmObserver in group 2. Reload: it starts again as resumed.
  await startTask(page, "Začať úlohu");
  await expect(app(page).locator(".tool-switch.locked")).toHaveText("ElmObserver");
  await page.reload();
  await expect(page.getByText("Stránka sa znovu načítala")).toBeVisible();
  await expect(page.locator(".tour")).toHaveCount(0);
  await startTask(page, "Začať úlohu");
  await expect(page.getByRole("heading", { name: "Čas vypršal" })).toBeVisible({ timeout: 10_000 });
  await button(page, "Pokračovať").click();
  await expect(page.getByRole("heading", { name: "Aká náročná bola úloha?" })).toBeVisible();
  await expect(page.locator(".scale-ends")).toContainText("tak akurát");

  await expect.poll(() => sent.find((s) => s.step === "task-1")?.payload).toMatchObject({
    taskId: "cart",
    tool: "observer",
    resumed: true,
    outcome: "timeout",
    correct: false,
    ms: 4000,
    lang: "sk",
    group: 2,
  });
  expect(sent.find((s) => s.step === "tutorial")?.payload).toMatchObject({ outcome: "gaveUp" });
  expect(sent.find((s) => s.step === "tour")?.payload).toMatchObject({ completed: false, seen: 1 });
});

test("without ?g the group is random (1 or 2); the theme switch keeps the task running", async ({ page }) => {
  const sent = await setup(page);
  await page.goto("./?reset=1&lang=en");
  await button(page, "Start").click();
  await expect.poll(() => sent.find((s) => s.step === "start")?.payload.group).toBeGreaterThan(0);
  expect([1, 2]).toContain(sent.find((s) => s.step === "start")!.payload.group);

  await answerAll(page);
  await button(page, "Continue").click();
  await button(page, "Skip").click();
  await startTask(page, "Start demo");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(app(page).locator("html")).toHaveAttribute("data-theme", "dark");
  // Still the same running tutorial (the timer did not restart, no new tour).
  await expect(page.locator(".timer")).not.toBeEmpty();
  await expect(page.locator(".tour")).toHaveCount(0);
  await expect(page.getByText("The page was reloaded")).toHaveCount(0);
});

test.describe("on a phone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });

  test("only a note that the experiment runs on a computer; nothing is sent", async ({ page }) => {
    const sent = await setup(page);
    await page.goto("./?reset=1&lang=sk");
    await expect(page.getByRole("heading", { name: "Iba na počítači" })).toBeVisible();
    await expect(page.getByText("Experiment sa dá spustiť iba na počítači.")).toBeVisible();
    await expect(page.getByRole("button")).toHaveCount(0);
    await expect(page.locator(".site-header")).toBeHidden();
    expect(sent).toEqual([]);
  });
});
