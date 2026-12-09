import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { boxOf, centreX, windowBox } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";

/** Google's window, as the harness's stand-in holds it (`harness/google-window.ts`). */
type Stand = { url: string; closed: boolean; focused: number; features: string } | null;
const googleWindow = (page: Page) =>
  page.evaluate(() => (window as unknown as { __google: { current: Stand } }).__google.current);

/** The animations running now: their durations (ms) and how often they repeat. */
const running = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => ({
        ms: Number(a.effect?.getTiming().duration),
        endless: a.effect?.getComputedTiming().iterations === Infinity,
      }))
      .sort((a, b) => a.ms - b.ms),
  );

/** Neither direction scrolls. */
const noScroll = (page: Page) =>
  page.evaluate(() => {
    const e = document.scrollingElement!;
    return e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight;
  });

test("F-sign-in.1 the landing page: Invite only, the headline with its neon LIVE and the lit mark, Join now, the room under it", async ({
  page,
}, info) => {
  await openScene(page, "page=home");
  const header = page.getByRole("banner");
  const pill = page.getByText("Invite only", { exact: true });
  const heading = page.getByRole("heading", { level: 1 });
  const line = page.getByText("Got an invite? Start streaming now!", { exact: true });
  const join = page.getByRole("main").getByRole("link", { name: "Join now" });
  const room = page.getByRole("region", { name: "Xovê's room" });
  await observe(page, info, { heading, join, room }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(header.getByText("How it works")).toBeVisible();
  await expect.soft(header.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect.soft(header.getByRole("link", { name: "Join now" })).toBeVisible();
  await expect.soft(heading).toHaveText(/An easy LIVE,\s*only on/i);
  await expect.soft(heading.getByRole("img", { name: "Xovê" })).toBeVisible();
  const tops = await Promise.all([pill, heading, line, join, room].map(async (l) => (await boxOf(l)).y));
  expect.soft([...tops].sort((a, b) => a - b)).toEqual(tops);
  await expect.soft(heading).toBeInViewport({ ratio: 1 });
  await expect.soft(join).toBeInViewport({ ratio: 1 });
  expect.soft(await noScroll(page)).toBe(true);
});

test("F-sign-in.2 the landing page's effects: the dots drift, LIVE and the mark flicker, the glow moves; with reduced motion nothing moves", async ({
  page,
}, info) => {
  await openScene(page, "page=home");
  const heading = page.getByRole("heading", { level: 1 });
  await observe(page, info, { heading }, async () => {
    await page.mouse.move(1, 1);
  });
  expect
    .soft(await running(page))
    .toEqual([7000, 9000, 13000, 17000, 22000, 23000].map((ms) => ({ ms, endless: true })));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openScene(page, "page=home");
  expect.soft(await running(page)).toEqual([]);
});

test("F-sign-in.3 Join now leads to Create your account, Sign in to Sign in, and each card to the other", async ({
  page,
}, info) => {
  await openScene(page, "page=home");
  const join = page.getByRole("main").getByRole("link", { name: "Join now" });
  await observe(page, info, { join }, async () => {
    await join.click();
  });
  await expect.soft(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await page.getByRole("region").getByRole("link", { name: "Sign in" }).click();
  await expect.soft(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect.soft(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect.soft(page.getByRole("region").getByRole("button")).toHaveText(["Google"]);
  await openScene(page, "page=home");
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await expect.soft(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("F-sign-in.4 Google opens in its window, and the page dims under a card saying where to finish", async ({
  page,
}, info) => {
  await openScene(page, "page=sign-in");
  const button = page.getByRole("button", { name: "Google" });
  const wait = page.getByRole("dialog", { name: "Waiting for Google" });
  await observe(page, info, { button, wait }, async () => {
    await button.click();
  });
  const opened = await googleWindow(page);
  expect.soft(opened?.url).toContain("/api/oauth2/authorization/google?next=signed-in");
  expect.soft(opened?.features).toContain("width=500,height=600");
  await expect.soft(wait).toContainText("Finish signing in in Google's window");
  await expect.soft(page.getByRole("button", { name: "Waiting for Google…" })).toBeDisabled();
  await page.getByRole("button", { name: "Show Google's window" }).click();
  expect.soft((await googleWindow(page))?.focused).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Waiting for Google…" }).click({ force: true });
  expect.soft((await googleWindow(page))?.url).toBe(opened?.url);
});

test("F-sign-in.5 Cancel, or closing Google's window, puts the page back", async ({ page }, info) => {
  await openScene(page, "page=sign-in");
  const button = page.getByRole("button", { name: "Google" });
  const wait = page.getByRole("dialog", { name: "Waiting for Google" });
  await button.click();
  await observe(page, info, { wait }, async () => {
    await page.getByRole("button", { name: "Cancel" }).click();
  });
  await expect.soft(wait).toHaveCount(0);
  expect.soft((await googleWindow(page))?.closed).toBe(true);
  await expect.soft(button).toBeEnabled();
  await button.click();
  await expect.soft(wait).toBeVisible();
  await page.evaluate(() =>
    (window as unknown as { __google: { closeByPerson: () => void } }).__google.closeByPerson(),
  );
  await expect.soft(wait).toHaveCount(0);
  await expect.soft(button).toBeEnabled();
  await expect.soft(page.getByRole("alert")).toHaveCount(0);
});

test("F-sign-in.6 signed in in Google's window: Xovê carries on in the same tab", async ({ page }, info) => {
  await openScene(page, "page=create-account");
  await page.getByRole("button", { name: "Google" }).click();
  const wait = page.getByRole("dialog", { name: "Waiting for Google" });
  await observe(page, info, { wait }, async () => {
    await page.evaluate(() =>
      (window as unknown as { __google: { signIn: (me: object) => void } }).__google.signIn({ status: "NONE" }),
    );
  });
  await expect.soft(page.getByRole("button", { name: "Request access" })).toBeVisible();
  await expect.soft(wait).toHaveCount(0);
  expect.soft((await googleWindow(page))?.closed).toBe(true);
});

test("F-sign-in.7 a blocked window goes to Google in the same tab", async ({ page }) => {
  await page.route("**/api/oauth2/authorization/google**", (route) => route.fulfill({ body: "Google" }));
  await openScene(page, "page=sign-in&google=blocked");
  const going = page.waitForRequest(/\/api\/oauth2\/authorization\/google\?next=signed-in/);
  await page.getByRole("button", { name: "Google" }).click();
  expect.soft((await going).isNavigationRequest()).toBe(true);
});

test("F-sign-in.8 a failed sign-in says what went wrong, on Sign in", async ({ page }, info) => {
  await openScene(page, "page=sign-in");
  await page.getByRole("button", { name: "Google" }).click();
  const alert = page.getByRole("alert");
  await observe(page, info, { alert }, async () => {
    await page.evaluate(() =>
      (window as unknown as { __google: { fail: (e: string) => void } }).__google.fail("login-failed"),
    );
  });
  await expect.soft(alert).toHaveText("Google sign-in didn't complete. Try again.");
  const google = page.getByRole("button", { name: "Google" });
  await expect.soft(google).toBeVisible();
  expect.soft((await boxOf(alert)).y).toBeLessThan((await boxOf(google)).y);
  for (const [code, words] of [
    ["email-not-verified", "Your Google account's email isn't verified, so it can't be used here."],
    ["something-else", "Something went wrong signing you in. Try again."],
  ] as const) {
    await openScene(page, `page=sign-in&error=${code}`);
    await expect.soft(page.getByRole("alert")).toHaveText(words);
  }
});

test("F-sign-in.9 the card is centred and the page never scrolls", async ({ page }, info) => {
  for (const [scene, title] of [
    ["page=sign-in", "Sign in"],
    ["page=create-account", "Create your account"],
  ] as const) {
    await openScene(page, scene);
    const card = page.getByRole("region", { name: title });
    await observe(page, info, { card }, async () => {
      await page.mouse.move(1, 1);
    });
    expect.soft(Math.abs(centreX(await boxOf(card)) - centreX(windowBox(page)))).toBeLessThan(1);
    await expect.soft(page.getByRole("contentinfo")).toHaveText("PrivacyTerms");
    expect.soft(await noScroll(page)).toBe(true);
  }
});
