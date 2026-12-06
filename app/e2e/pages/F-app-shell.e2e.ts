import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { blinks } from "../support/frames.ts";
import { boxOf, centreX, windowBox } from "../support/geometry.ts";
import { computed, LOOK, pxOf, cssOf } from "../support/looks.ts";
import { FIXED_TIME, openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { spend, WORDMARK_MS } from "../support/timing.ts";
import { requestsSoFar, videoRoom } from "../support/harness.ts";
import { stageOf } from "../support/stage.ts";
import { headerOf, myMenu, openFrom } from "../header/header.ts";

/**
 * My menu opened and settled: a press while it unrolls can be lost (the row under the pointer moves
 * between the press and the release, on a busy machine).
 */
const openMine = (page: Page) => openFrom(page.getByRole("button", { name: /: account/ }), myMenu(page));

test("F-app-shell.1 a member lands in the room, with its header", async ({ page }, info) => {
  await openScene(page, "s=live");
  const stage = page.getByRole("region", { name: "Shared screen" });
  const banner = page.getByRole("banner");
  await observe(page, info, { stage, banner }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(stage).toBeVisible();
  await expect.soft(banner.getByRole("img", { name: "Xovê" })).toBeVisible();
  await expect.soft(page.getByRole("link", { name: "Continue with Google" })).toHaveCount(0);
  await expect.soft(page.getByText("Loading…", { exact: true })).toHaveCount(0);
});

test("F-app-shell.2 signing out in the room lands on the sign-in page", async ({ page }, info) => {
  await openScene(page, "s=live");
  await openMine(page);
  const signOut = page.getByRole("button", { name: "Sign out" });
  await observe(page, info, { signOut }, async () => {
    await signOut.click();
  });
  await expect.soft(page.getByRole("link", { name: "Continue with Google" })).toBeVisible();
  await expect.soft(page.getByRole("region", { name: "Shared screen" })).toHaveCount(0);
});

test("F-app-shell.3 an admin's Admin row in my menu opens Admin over the room", async ({ page }, info) => {
  await openScene(page, "s=live&admin=1");
  await openMine(page);
  const admin = page.getByRole("button", { name: "Admin" });
  await observe(page, info, { admin }, async () => {
    await admin.click();
  });
  const layer = page.getByRole("dialog", { name: "Admin" });
  await expect.soft(layer.getByRole("heading", { level: 2, name: /^Waiting for access/ })).toBeVisible();
  await expect.soft(layer.getByRole("button", { name: "Back" })).toBeVisible();
  // The room stays behind it, still playing.
  await expect.soft(stageOf(page)).toBeAttached();
});

test("F-app-shell.4 the fonts load: Bricolage Grotesque for headings, IBM Plex Sans for text, IBM Plex Mono for counters", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const heading = page.getByRole("heading", { level: 2, name: "Marina" });
  await observe(page, info, { heading }, async () => {
    await page.mouse.move(1, 1);
  });
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, ""));
  });
  for (const family of ["Bricolage Grotesque", "IBM Plex Sans", "IBM Plex Mono"]) expect.soft(loaded).toContain(family);
  await expect.soft(heading).toHaveCSS("font-family", await computed(page, "font-family", LOOK.fontDisplay));
  await expect.soft(page.locator("body")).toHaveCSS("font-family", await computed(page, "font-family", LOOK.fontBody));
  await expect
    .soft(page.getByText("LIVE", { exact: true }).first())
    .toHaveCSS("font-family", await computed(page, "font-family", LOOK.fontMono));
});

test("F-app-shell.5 the global styles: the dark ground, the text colour, no page margin, dark controls", async ({
  page,
}, info) => {
  await openScene(page, "page=request");
  const body = page.locator("body");
  await observe(page, info, { body }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(body).toHaveCSS("background-color", await computed(page, "background-color", LOOK.ground));
  await expect.soft(body).toHaveCSS("color", await computed(page, "color", LOOK.text));
  await expect.soft(body).toHaveCSS("margin", "0px");
  await expect.soft(body).toHaveCSS("line-height", await computed(page, "line-height", LOOK.lineHeight));
  await expect.soft(page.locator("html")).toHaveCSS("color-scheme", "dark");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect.soft(wide).toBeLessThanOrEqual(0);
});

test("F-app-shell.6 the page shell centres a page's column, the sign-in page with a soft red glow at the top, admin's under the header", async ({
  page,
}, info) => {
  await openScene(page, "page=home");
  const shell = page.getByRole("main");
  const column = page.getByRole("region", { name: "Go live with your friends." });
  await observe(page, info, { shell, column }, async () => {
    await page.mouse.move(1, 1);
  });
  const glow = await computed(page, "color", LOOK.accentSoft);
  await expect.soft(shell).toHaveCSS("background-image", /radial-gradient\(/);
  expect.soft(await cssOf(shell, "background-image")).toContain(glow);
  const box = await boxOf(column);
  expect.soft(Math.abs(centreX(box) - centreX(windowBox(page)))).toBeLessThan(1);
  expect.soft(box.width).toBeLessThanOrEqual(await pxOf(page, "var(--home-card-width)"));
  // The form page: the same frame, its column no wider than a card, no glow.
  await openScene(page, "page=request");
  await expect.soft(page.getByRole("main")).toHaveCSS("background-image", "none");
  await expect
    .soft(page.getByRole("main"))
    .toHaveCSS("background-color", await computed(page, "background-color", LOOK.ground));
  // Admin alone: the room's header across the top, its column under it, centred, as wide as the admin's.
  await openScene(page, "page=admin");
  const header = await boxOf(page.getByRole("banner"));
  expect.soft(header.y).toBeLessThan(1);
  // The column: Admin's heading and its two lists, together.
  const parts = await Promise.all(
    [/^Waiting for access/, /^Members/].map((name) => boxOf(page.getByRole("region", { name }))),
  );
  const left = Math.min(...parts.map((b) => b.x));
  const right = Math.max(...parts.map((b) => b.x + b.width));
  const wide = { x: left, y: Math.min(...parts.map((b) => b.y)), width: right - left, height: 0 };
  expect.soft(wide.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
  expect.soft(Math.abs(centreX(wide) - centreX(windowBox(page)))).toBeLessThan(1);
  expect.soft(wide.width).toBeLessThanOrEqual(await pxOf(page, "var(--admin-width)"));
});

test("F-app-shell.7 the wordmark plays once when pointed at and comes back to rest", async ({ page }, info) => {
  await openScene(page, "page=home");
  const mark = page.getByRole("img", { name: "Xovê" });
  const letters = mark.locator("[data-letters]");
  const seen = await observe(page, info, { mark, letters }, async () => {
    await mark.hover();
    // It plays its whole timeline once.
    await spend(page, WORDMARK_MS);
  });
  // It moved while it played: the letters slid left.
  const xs = seen.frames.map((f) => f.seen.letters?.box?.x ?? 0);
  expect.soft(Math.min(...xs)).toBeLessThan((xs[0] ?? 0) - 5);
  // And it's back where it started.
  expect.soft(seen.after.letters?.box).toEqual(seen.before.letters?.box);
  expect.soft(blinks(seen.frames, "mark")).toEqual([]);
  await expect.soft(mark).not.toHaveAttribute("tabindex", /.*/);
});

test("F-app-shell.8 the keyboard's focus is a red ring, 2 px out, on any control without its own", async ({
  page,
}, info) => {
  await openScene(page, "page=request");
  const other = page.getByRole("button", { name: "Use another account" });
  await observe(page, info, { other }, async () => {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
  });
  await expect.soft(other).toBeFocused();
  await expect.soft(other).toHaveCSS("outline", await computed(page, "outline", LOOK.focusRing));
  await expect.soft(other).toHaveCSS("outline-offset", await computed(page, "outline-offset", LOOK.focusOffset));
});

/** The harness with the check of who's signed in answered as `me` says, on a clock the test moves. */
async function openWithMe(page: Page, me: "down" | "fail" | "later") {
  // The page's clock flows as usual, and the test jumps it over the long waits (a real second or so may
  // pass besides: the cases allow for it; the exact timings are the unit tests').
  await page.clock.install({ time: FIXED_TIME });
  await page.goto(`/?me=${me}&panel=0&still=1`);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}
const cantReach = (page: Page) => page.getByRole("heading", { name: "Can't reach Xovê" });

test("F-app-shell.9 the API out of reach: the page says so, counts down to its next try, and offers nothing to press", async ({
  page,
}, info) => {
  await openWithMe(page, "down");
  const heading = cantReach(page);
  await heading.waitFor();
  const line = page.getByText(/^Trying again in \d+ s\.$/);
  await observe(page, info, { heading, line }, async () => {
    await page.clock.runFor(1_000);
  });
  await expect.soft(line).toHaveText(/^Trying again in [12] s\.$/);
  await expect.soft(page.getByText("Reconnecting")).toBeVisible();
  await expect.soft(page.getByRole("button")).toHaveCount(0);
  await expect.soft(page.getByRole("link", { name: "Continue with Google" })).toHaveCount(0);
  // Past the first try, the count starts again from the next, longer wait.
  await page.clock.runFor(2_000);
  await expect.soft(line).toHaveText(/^Trying again in [34] s\.$/);
});

test("F-app-shell.10 after its tries it stops and says so; Try again starts a new round", async ({ page }, info) => {
  await openWithMe(page, "down");
  await cantReach(page).waitFor();
  await page.clock.runFor(2_000 + 4_000 + 8_000 + 16_000 + 30_000 + 30_000);
  const tryAgain = page.getByRole("button", { name: "Try again" });
  await observe(page, info, { tryAgain }, async () => {
    await expect(page.getByText("Check your connection and try again.")).toBeVisible();
  });
  await tryAgain.click();
  await expect.soft(page.getByText("Reconnecting")).toBeVisible();
  await expect.soft(page.getByRole("button")).toHaveCount(0);
});

test("F-app-shell.11 back in reach, it goes on to the room, still signed in", async ({ page }, info) => {
  await openWithMe(page, "later");
  await cantReach(page).waitFor();
  const stage = page.getByRole("region", { name: "Shared screen" });
  await observe(page, info, { stage }, async () => {
    await page.clock.runFor(2_000 + 4_000);
    await stage.waitFor();
  });
  await expect.soft(stage).toBeVisible();
  await expect.soft(page.getByRole("link", { name: "Continue with Google" })).toHaveCount(0);
});

test("F-app-shell.12 any other answer: Something went wrong; Try again waits while it tries and a moment after", async ({
  page,
}, info) => {
  await openWithMe(page, "fail");
  await page.getByRole("heading", { name: "Something went wrong" }).waitFor();
  const tryAgain = page.getByRole("button", { name: "Try again" });
  const wait = page.getByRole("button", { name: "Please wait…" });
  await observe(page, info, { tryAgain, wait }, async () => {
    await tryAgain.click();
    await wait.waitFor();
  });
  await expect.soft(wait).toBeDisabled();
  await expect.soft(tryAgain).toHaveCount(0);
  await page.clock.runFor(5_000);
  await expect.soft(tryAgain).toBeEnabled();
  await expect.soft(page.locator("body")).not.toContainText(/\d{3}|server|network|timeout/i);
});

/** Where the room's sound and pictures come from: the video room the page opened, still joined. */
async function stillInTheCall(page: Page, before: { opened: number; seats: number }) {
  const room = await videoRoom(page);
  expect.soft(room.opened).toBe(before.opened);
  expect.soft(room.left).toBe(false);
  const seats = (await requestsSoFar(page)).filter((r) => r === "POST /api/room/enter").length;
  expect.soft(seats).toBe(before.seats);
}

async function callNow(page: Page) {
  const room = await videoRoom(page);
  const seats = (await requestsSoFar(page)).filter((r) => r === "POST /api/room/enter").length;
  return { opened: room.opened, seats };
}

test("F-app-shell.13 a profile or Admin opens over the room and back, the call never dropping", async ({
  page,
}, info) => {
  await openScene(page, "s=live&admin=1");
  const room = page.url();
  const before = await callNow(page);
  const me = page.getByRole("button", { name: /: account/ });
  await observe(page, info, { me }, async () => {
    await openMine(page);
    await page.getByRole("button", { name: "Your profile" }).click();
  });
  await expect.soft(page.getByRole("dialog", { name: "Henrique Brauveres" })).toBeVisible();
  // The stage plays on behind the layer.
  await expect.soft(stageOf(page).getByLabel("Marina's shared screen")).toBeAttached();
  await page.keyboard.press("Escape");
  // Esc goes back through the history, a moment after the layer closes: back in the room's address,
  // the profile is gone before Admin opens (a step back still on its way would undo Admin).
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(room);
  await openMine(page);
  await page.getByRole("button", { name: "Admin" }).click();
  await page.getByRole("dialog", { name: "Admin" }).getByRole("button", { name: "Back" }).click();
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await stillInTheCall(page, before);
});

test("F-app-shell.14 back closes one step at a time: the arrow, Esc and the browser's back", async ({ page }, info) => {
  await openScene(page, "s=live&admin=1&router=browser");
  await openMine(page);
  await page.getByRole("button", { name: "Admin" }).click();
  const admin = page.getByRole("dialog", { name: "Admin" });
  await admin.getByRole("button", { name: "Open Rafa Lima's profile" }).click();
  const rafa = page.getByRole("dialog", { name: "Rafa" });
  await rafa.waitFor();
  const back = rafa.getByRole("button", { name: "Back" });
  await observe(page, info, { back }, async () => {
    await back.click();
  });
  // The arrow: back to Admin.
  await expect.soft(admin).toBeVisible();
  await expect.soft(rafa).toHaveCount(0);
  // Esc: back to the room.
  await page.keyboard.press("Escape");
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  expect.soft(new URL(page.url()).pathname).toBe("/room");
  // The browser's back, from a profile opened over the room: back to the room again.
  await headerOf(page).search.fill("ma");
  await page.getByRole("button", { name: "Marina P000-0002" }).click();
  await page.getByRole("dialog", { name: "Marina" }).waitFor();
  expect.soft(new URL(page.url()).pathname).toBe("/u/P0000002");
  await page.goBack();
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  expect.soft(new URL(page.url()).pathname).toBe("/room");
  // Back from the room reopens nothing it closed: it leaves for wherever came before the room.
  await page.goBack();
  expect.soft(page.url()).not.toMatch(/\/(u\/|admin)/);
});

test("F-app-shell.15 a screen opened over the room, reloaded, shows alone", async ({ page }, info) => {
  await openScene(page, "s=live&router=browser");
  await headerOf(page).search.fill("ma");
  await page.getByRole("button", { name: "Marina P000-0002" }).click();
  await page.getByRole("dialog", { name: "Marina" }).waitFor();
  const heading = page.getByRole("heading", { level: 1, name: "Marina" });
  // The recording lives in the page, which a reload replaces: it watches the page that came back.
  await page.reload();
  await heading.waitFor();
  await observe(page, info, { heading }, async () => {
    await page.mouse.move(1, 1);
  });
  expect.soft(new URL(page.url()).pathname).toBe("/u/P0000002");
  // Alone: the room's header with Enter room, no layer and no room under it.
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await expect.soft(page.getByRole("link", { name: "Enter room" })).toBeVisible();
  await expect.soft(page.getByRole("region", { name: "Shared screen" })).toHaveCount(0);
});
