import { chromium, type Locator, type Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { blinks } from "../support/frames.ts";
import { boxOf, centreX, windowBox } from "../support/geometry.ts";
import { computed, LOOK, pxOf, cssOf, widthOf } from "../support/looks.ts";
import { FIXED_TIME, openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { spend, WORDMARK_MS } from "../support/timing.ts";
import { requestsSoFar, videoRoom } from "../support/harness.ts";
import { stageOf } from "../support/stage.ts";
import { headerOf, openFrom, openMine, peopleDrawer } from "../header/header.ts";

test("F-app-shell.1 a member lands in the room, with its header", async ({ page }, info) => {
  await openScene(page, "s=live");
  const stage = page.getByRole("region", { name: "Shared screen" });
  const banner = page.getByRole("banner");
  await observe(page, info, { stage, banner }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(stage).toBeVisible();
  await expect.soft(banner.getByRole("img", { name: "Xovê" })).toBeVisible();
  await expect.soft(page.getByText("Got an invite? Start streaming now!")).toHaveCount(0);
  await expect.soft(page.getByText("Loading…", { exact: true })).toHaveCount(0);
});

test("F-app-shell.2 signing out in the room lands on the landing page", async ({ page }, info) => {
  await openScene(page, "s=live");
  await openMine(page);
  const signOut = page.getByRole("button", { name: "Sign out" });
  await observe(page, info, { signOut }, async () => {
    await signOut.click();
  });
  await expect.soft(page.getByText("Got an invite? Start streaming now!")).toBeVisible();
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

test("F-app-shell.6 the page shell centres a page's column, admin's under the header", async ({ page }, info) => {
  // The form page: its column centred, no wider than a card, on the plain ground.
  await openScene(page, "page=request");
  const shell = page.getByRole("main");
  const column = shell.locator("section").first();
  await observe(page, info, { shell, column }, async () => {
    await page.mouse.move(1, 1);
  });
  const box = await boxOf(column);
  expect.soft(Math.abs(centreX(box) - centreX(windowBox(page)))).toBeLessThan(1);
  expect.soft(box.width).toBeLessThanOrEqual(await pxOf(page, "var(--card-width)"));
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
  await openScene(page, "page=request");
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
  // The count is checked below; it ticks each second on the flowing clock, so the record leaves it out.
  await observe(page, info, { heading }, async () => {
    await page.clock.runFor(1_000);
  });
  await expect.soft(line).toHaveText(/^Trying again in [12] s\.$/);
  await expect.soft(page.getByText("Reconnecting")).toBeVisible();
  await expect.soft(page.getByRole("button")).toHaveCount(0);
  await expect.soft(page.getByText("Got an invite? Start streaming now!")).toHaveCount(0);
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
  await expect.soft(page.getByText("Got an invite? Start streaming now!")).toHaveCount(0);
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

/** A layer's pieces: the layer, its bar (what holds the title), the back button, the scrolling box. */
function layerParts(page: Page, name: string) {
  const layer = page.getByRole("dialog", { name });
  const title = layer.getByRole("heading", { level: 2, name });
  return {
    layer,
    title,
    bar: title.locator(".."),
    back: layer.getByRole("button", { name: "Back" }),
    scroller: layer.locator(":scope > div").first(),
    thumb: layer.locator('[data-scroll-thumb="box"]'),
  };
}

async function myProfileOver(page: Page, query: string) {
  await openScene(page, query);
  await openMine(page);
  await page.getByRole("button", { name: "Your profile" }).click();
  const parts = layerParts(page, "Henrique Brauveres");
  await parts.layer.waitFor();
  await barAt(parts.bar, 56);
  return parts;
}

/** The bar has finished gliding into the shape `height` says: 56 px floating, 48 px slim. */
async function barAt(bar: Locator, height: number) {
  await expect.poll(async () => (await boxOf(bar)).height).toBe(height);
}

test("F-app-shell.16 over the room, a screen's bar floats: the round back arrow and the bar's title, no Esc", async ({
  page,
}, info) => {
  const { layer, bar, back, title } = await myProfileOver(page, "s=live&admin=1&banners=1");
  await observe(page, info, { bar }, async () => {
    await page.mouse.move(1, 1);
  });
  const l = await boxOf(layer);
  const b = await boxOf(bar);
  const a = await boxOf(back);
  // 16 px in from the layer's edges (its 1 px border inside them), 56 px tall, rounded and frosted.
  expect.soft(Math.round(b.y - l.y)).toBe(17);
  expect.soft(Math.round(b.x - l.x)).toBe(17);
  expect.soft(Math.round(l.x + l.width - (b.x + b.width))).toBe(17);
  expect.soft(b.height).toBe(56);
  expect.soft(await cssOf(bar, "border-radius")).toBe("14px");
  expect.soft(await cssOf(bar, "backdrop-filter")).toBe("blur(10px)");
  // The app's round button, medium, with the same room above, below and to its left.
  expect.soft([a.width, a.height]).toEqual([34, 34]);
  const above = a.y - b.y;
  expect.soft(Math.abs(above - (b.y + b.height - (a.y + a.height)))).toBeLessThan(1);
  expect.soft(Math.abs(a.x - b.x - above)).toBeLessThanOrEqual(1);
  await expect.soft(title).toHaveText(/^Henrique BrauveresUser profile/);
  await expect.soft(bar).not.toContainText("Esc");
  // Admin wears the same bar, its own title.
  await page.keyboard.press("Escape");
  await expect(layer).toHaveCount(0);
  await openMine(page);
  await page.getByRole("button", { name: "Admin" }).click();
  const admin = layerParts(page, "Admin");
  await admin.layer.waitFor();
  expect.soft((await boxOf(admin.bar)).height).toBe(56);
  expect.soft((await boxOf(admin.back)).width).toBe(34);
  await expect.soft(admin.bar).not.toContainText("Esc");
});

test("F-app-shell.17 scrolled, the bar glides into a slim strip and shows the name once it's under the bar", async ({
  page,
}, info) => {
  const { layer, bar, title, scroller } = await myProfileOver(page, "s=live&banners=1&comments=many");
  const name = layer.getByRole("heading", { level: 1, name: "Henrique Brauveres" });
  const placeOnPage = () =>
    scroller.evaluate((box) => box.querySelector("h1")!.getBoundingClientRect().top + box.scrollTop);
  const before = await placeOnPage();
  await observe(page, info, { bar }, async () => {
    await scroller.evaluate((box) => box.scrollBy(0, 40));
    await expect(bar).toHaveAttribute("data-scrolled", "true");
    await barAt(bar, 48);
  });
  const l = await boxOf(layer);
  const b = await boxOf(bar);
  // A slim strip joined to the layer's top, full width, square and darker; the page under it hasn't moved.
  expect.soft([Math.round(b.y - l.y), Math.round(b.x - l.x), b.height]).toEqual([1, 1, 48]);
  expect.soft(Math.round(b.width)).toBe(Math.round(l.width - 2));
  expect.soft(await cssOf(bar, "border-radius")).toBe("0px");
  expect.soft(await cssOf(bar, "background-color")).toBe("rgba(12, 12, 14, 0.86)");
  expect.soft(await placeOnPage()).toBe(before);
  await expect.soft(title).not.toHaveAttribute("data-named");
  // Its name gone under the bar, the bar shows it; back at the top, the floating bar and "User profile".
  await name.evaluate((h) => h.scrollIntoView({ block: "start" }));
  await expect.soft(title).toHaveAttribute("data-named", "true");
  await scroller.evaluate((box) => box.scrollTo(0, 0));
  await expect.soft(bar).not.toHaveAttribute("data-scrolled");
  await expect.soft(title).not.toHaveAttribute("data-named");
  await barAt(bar, 56);
  // 280 ms to glide, 220 ms for the titles; with reduced motion, nothing moves.
  expect.soft(await cssOf(bar, "transition-duration")).toContain("0.28s");
  expect.soft(await cssOf(title.locator("[aria-hidden]").first(), "transition-duration")).toContain("0.22s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect.soft(parseFloat(await cssOf(bar, "transition-duration"))).toBeLessThan(0.001);
});

test("F-app-shell.18 Xovê's scrollbar over a layer and a screen alone, clear of the corners; the slim one elsewhere", async ({
  page,
  baseURL,
}, info) => {
  const { layer, thumb, scroller } = await myProfileOver(page, "s=live&banners=1&comments=many");
  await observe(page, info, { thumb }, async () => {
    await layer.hover();
  });
  // Drawn over the content, inside the layer's rounded corners, 3 px from its edge; the browser's hidden.
  const l = await boxOf(layer);
  const t = await boxOf(thumb);
  expect.soft(t.width).toBe(4);
  expect.soft(Math.round(l.x + l.width - 1 - (t.x + t.width))).toBe(3);
  expect.soft(t.y).toBeGreaterThanOrEqual(l.y + 1 + 16);
  expect.soft(await cssOf(scroller, "scrollbar-width")).toBe("none");
  expect.soft(await cssOf(thumb, "background-color")).toBe("rgba(255, 255, 255, 0.4)");
  // Dragged, it scrolls the page; at the end it stops 16 px clear of the bottom corner.
  await page.mouse.move(t.x + 2, t.y + 10);
  await page.mouse.down();
  await page.mouse.move(t.x + 2, l.y + l.height + 200, { steps: 4 });
  await page.mouse.up();
  const end = await scroller.evaluate((box) => box.scrollHeight - box.clientHeight - box.scrollTop);
  expect.soft(end).toBeLessThan(1);
  const last = await boxOf(thumb);
  expect.soft(Math.round(l.y + l.height - 1 - (last.y + last.height))).toBe(16);
  // The keys scroll the layer as before: Page Down from inside it.
  await scroller.evaluate((box) => box.scrollTo(0, 0));
  await layer.getByRole("button", { name: "Back" }).focus();
  await page.keyboard.press("PageDown");
  await expect.poll(() => scroller.evaluate((box) => box.scrollTop)).toBeGreaterThan(0);
  // A profile opened alone: the page scrolls under Xovê's own.
  await openScene(page, "banners=1&comments=many&page=person");
  await expect.soft(page.locator('[data-scroll-thumb="page"]')).toBeVisible();
  expect.soft(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe("none");
  // A second browser, launched here: the project's browsers hide their scrollbars (Playwright's default for
  // steady pictures), and a scrollbar's lane can only be measured where one is drawn.
  // In a browser that draws scrollbars: no lane beside a layer or a screen alone,
  // and every other box's lane is the slim 4 px one, at 1920 × 1080 and at 1280 × 720.
  const shown = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  try {
    for (const viewport of [
      { width: 1920, height: 1080 },
      { width: 1280, height: 720 },
    ]) {
      const other = await shown.newPage({ viewport, ...(baseURL ? { baseURL } : {}) });
      await other.goto("/?banners=1&comments=many&page=person&panel=0&still=1");
      await other.locator('[data-scroll-thumb="page"]').waitFor();
      expect.soft(await other.evaluate(() => window.innerWidth - document.documentElement.clientWidth)).toBe(0);
      await other.goto("/?s=empty&panel=0&still=1");
      await other.getByRole("button", { name: "Settings" }).click();
      const panel = other.getByRole("dialog", { name: "Settings" });
      await panel.getByRole("tab", { name: "Camera" }).click();
      await panel.getByRole("button", { name: /^Camera: / }).click();
      const list = panel.getByRole("menu", { name: "Camera" });
      expect
        .soft(
          await list.evaluate(
            (e: HTMLElement) =>
              e.offsetWidth -
              e.clientWidth -
              (parseFloat(getComputedStyle(e).borderLeftWidth) + parseFloat(getComputedStyle(e).borderRightWidth)),
          ),
        )
        .toBe(4);
      await other.close();
    }
  } finally {
    await shown.close();
  }
});

/**
 * The room's root size: 76% of the browser's 16 px plus 0.2% of the window's width, never more than
 * plus 0.4% of its height, never under 14 px (px).
 */
const rootAt = (width: number, height: number) => Math.max(14, Math.min(12.16 + 0.002 * width, 12.16 + 0.004 * height));
/** A few windows: 1×, 1440p, an ultrawide held by its height, two laptops. */
const ROOM_WINDOWS = [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1300 },
  { width: 3440, height: 1300 },
  { width: 1366, height: 650 },
  { width: 1280, height: 600 },
] as const;
/** At 1×: the root's size, a row's face and the logo (px); the drawer is a sixth of the window, at least 17 rem. */
const AT_1X = { root: 16, face: 36, logo: 32, drawerLeast: 17 } as const;

test("F-app-shell.19 the room is one picture at one scale, growing gently with the window: its text, the logo and a face together, the drawer a sixth of the width", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const drawer = peopleDrawer(page);
  await openFrom(headerOf(page).people, drawer);
  const face = drawer.getByRole("button", { name: /^Ana's profile/ }).locator("[data-initial]");
  const logo = page.locator('header svg[aria-label="Xovê"]').first();
  for (const w of ROOM_WINDOWS) {
    await page.setViewportSize({ width: w.width, height: w.height });
    await observe(page, info, { drawer }, () => page.mouse.move(1, 1));
    const want = rootAt(w.width, w.height);
    const scale = want / AT_1X.root;
    const root = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    expect.soft(root, `${w.width} × ${w.height}`).toBeCloseTo(want, 1);
    expect
      .soft(await widthOf(drawer), `${w.width} × ${w.height}`)
      .toBeCloseTo(Math.max(AT_1X.drawerLeast * want, w.width / 6), 0);
    expect.soft(await widthOf(face), `${w.width} × ${w.height}`).toBeCloseTo(AT_1X.face * scale, 0);
    const logoHeight = await logo.evaluate((e) => e.getBoundingClientRect().height);
    expect.soft(logoHeight, `${w.width} × ${w.height}`).toBeCloseTo(AT_1X.logo * scale, 0);
  }
});
