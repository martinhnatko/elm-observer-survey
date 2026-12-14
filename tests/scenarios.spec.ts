/**
 * Checks every scenario on its own (runner.html): the bug of the report
 * really shows in the UI, and one build has both tools, so switching keeps
 * the app's state.
 */

import { expect, test, type Page } from "@playwright/test";

const runner = (app: string, module: string, tool = "logs") =>
  `runner.html?app=${app}&module=${module}&tool=${tool}&lang=en`;

/** All console panel lines, whitespace removed (Debug.toString spacing does not matter). */
async function lines(page: Page): Promise<string[]> {
  const texts = await page.locator("#console-panel .console-line").allTextContents();
  return texts.map((t) => t.replace(/\s+/g, ""));
}

async function lastModel(page: Page): Promise<string> {
  const all = await lines(page);
  return [...all].reverse().find((l) => l.startsWith("model:") || l.startsWith("init:")) ?? "";
}

test("counter: changing the label resets the count", async ({ page }) => {
  await page.goto(runner("counter", "LoggedCounter"));
  const plus = page.getByRole("button", { name: "+" });
  await plus.click();
  await plus.click();
  await expect(page.getByText("Clicks: 2")).toBeVisible();
  await page.locator("label.field", { hasText: "Label" }).locator("input").fill("Taps");
  await expect(page.getByText("Taps: 0")).toBeVisible();
  expect(await lastModel(page)).toContain("count=0");
});

test("cart: Remove keeps only the removed product", async ({ page }) => {
  await page.goto(runner("cart", "LoggedCart"));
  const add = page.getByRole("button", { name: "Add to cart" });
  for (const i of [0, 1, 2]) await add.nth(i).click();
  const cartItems = page.locator("li", { has: page.getByRole("button", { name: "Remove" }) });
  await expect(cartItems).toHaveCount(3);
  // A product already in the cart cannot be added again.
  for (const i of [0, 1, 2]) await expect(add.nth(i)).toBeDisabled();
  // Remove the Pen: the Sticker and the Mug disappear, the Pen stays.
  await cartItems.filter({ hasText: "Pen" }).getByRole("button", { name: "Remove" }).click();
  await expect(cartItems).toHaveCount(1);
  await expect(cartItems).toContainText("Pen");
  expect(await lastModel(page)).toContain('cart=["Pen"]');
  await expect(add.nth(0)).toBeEnabled();
  await expect(add.nth(1)).toBeDisabled();
  // Clear still works.
  await page.getByRole("button", { name: "Clear cart" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("form: Sign up is blocked without the newsletter", async ({ page }) => {
  await page.goto(runner("form", "LoggedForm"));
  const field = (name: string) => page.locator("label.field", { hasText: name }).locator("input, select");
  const signUp = page.getByRole("button", { name: "Sign up" });
  await field("Name").fill("Ada Lovelace");
  await field("E-mail").fill("ada@example.com");
  await expect(signUp).toBeDisabled();
  expect(await lastModel(page)).toContain('errors=["Choosehowoftenweshouldwrite"]');

  await page.getByLabel("Send me the newsletter").check();
  await field("How often?").selectOption("weekly");
  await expect(signUp).toBeEnabled();
  await signUp.click();
  await expect(page.getByText("You are signed up.")).toBeVisible();
});

for (const [app, module] of [["counter", "LoggedCounter"], ["cart", "LoggedCart"], ["form", "LoggedForm"]]) {
  test(`${app}: one build has ElmObserver and the console`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(runner(app, module, "observer"));
    await expect.poll(() => page.evaluate(() => {
      const panel = document.getElementById("elmobserver-root")?.shadowRoot?.querySelector(".elmobserver-panel");
      return panel?.classList.contains("open") ?? false;
    })).toBe(true);
    await expect(page.locator("#console-panel")).toBeHidden();
    await expect(page.locator("#console-panel .console-line").first()).toHaveText(/^init: /);

    // Send one message: click an enabled button, or type into the first input.
    const buttons = page.locator(".app button:not([disabled])");
    if (await buttons.count()) await buttons.first().click();
    else await page.locator(".app input").first().fill("x");
    const history = () => page.evaluate(() => window.__ELMOBSERVER__?.history.length ?? 0);
    await expect.poll(history).toBe(2);
    expect(await lines(page)).toEqual(expect.arrayContaining([expect.stringMatching(/^msg:/), expect.stringMatching(/^model:/)]));
    // ElmObserver's own status lines stay out of the console panel.
    expect((await lines(page)).some((l) => l.includes("ElmObserver"))).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("switching the tool keeps the app's state and leaves time travel", async ({ page }) => {
  await page.goto(runner("counter", "LoggedCounter", "observer"));
  const plus = page.getByRole("button", { name: "+" });
  await plus.click();
  await plus.click();
  await plus.click();
  await expect(page.getByText("Clicks: 3")).toBeVisible();

  // Show an older state in ElmObserver, then switch to the console.
  await page.evaluate(() => (window.__ELMOBSERVER__ as unknown as { select(i: number): void }).select(1));
  await expect(page.getByText("Clicks: 1")).toBeVisible();
  await page.getByRole("button", { name: "Console (Debug.log)" }).click();
  await expect(page.locator("#console-panel")).toBeVisible();
  await expect(page.locator("#elmobserver-root")).toBeHidden();
  await expect(page.getByText("Clicks: 3")).toBeVisible();

  await plus.click();
  await expect(page.getByText("Clicks: 4")).toBeVisible();
  await page.getByRole("button", { name: "ElmObserver" }).click();
  await expect(page.locator("#console-panel")).toBeHidden();
  expect(await page.evaluate(() => window.__ELMOBSERVER__?.history.length)).toBe(5);
});

test("the runner and ElmObserver follow the survey's dark theme", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("elm-observer-survey-theme", "dark"));
  await page.goto(runner("counter", "LoggedCounter", "observer"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#elmobserver-root")).toHaveAttribute("data-theme", "dark");
});

test("with lock=1 the tool is fixed: no switch, only its name", async ({ page }) => {
  await page.goto(runner("cart", "LoggedCart", "logs") + "&lock=1");
  await expect(page.locator(".tool-switch.locked")).toHaveText("Console (Debug.log)");
  await expect(page.locator(".tool-switch button")).toHaveCount(0);
  await expect(page.locator("#console-panel")).toBeVisible();
  await page.evaluate(() => window.surveyRunner?.setTool("observer", "user"));
  await expect(page.locator("#console-panel")).toBeVisible();
  await expect(page.locator("#elmobserver-root")).toBeHidden();
});
