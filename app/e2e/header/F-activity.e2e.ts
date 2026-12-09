import type { Locator } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { blinks, drift } from "../support/frames.ts";
import { FIXED_TIME, openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { glassUnderBreakingParentsWhile } from "../support/glass.ts";
import { boxOf, inside, windowBox } from "../support/geometry.ts";
import { ACTIVITY_WIDTH } from "../../src/features/room/components/header/header-bell/constants/bell.constants.ts";
import { trackLive } from "../support/track-live.ts";
import { CORNER_PARTS, contentWhileGrowing, cornerMoves, halfway, sizeTurns } from "./corner-motion.ts";
import { pxOf, SIZE } from "../support/looks.ts";
import { pointAt, pointAway } from "../support/pointer.ts";
import { untilStill } from "../support/timing.ts";
import { commentArrives, marinaGoesLive as marinaStartsSharing } from "../support/harness.ts";
import {
  activityList,
  everyoneStops,
  headerOf,
  iShareMyScreen,
  marinaGoesLive,
  openAsGlass,
  openFrom,
  rolledUp,
  styleOf,
} from "./header.ts";
import { expectCut, expectTipOnRest, LONG_NAME, nameIn, tipOf } from "../support/names.ts";

/** How far past the scene's moment the clock goes: an hour and a half, which rounded to nearest would read 2 h. */
const LATER_MS = 90 * 60_000;

/** Every event of F-activity.15's scene: three joins, three stops and Marina's start. */
const SEVEN_NEW = 7;

test("F-activity.1 at rest the bell counts what's new, its name says the latest and how long ago", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const seen = await observe(page, info, { bell }, () => pointAway(page));
  await expect.soft(bell).toHaveAccessibleName("Activity: Ana joined, now, 3 new");
  await expect.soft(bell.getByText("3", { exact: true })).toBeVisible();
  await expect.soft(bell).toHaveAttribute("aria-expanded", "false");
  // A round header button: 40 px a side, its badge on the corner.
  const b = await boxOf(bell);
  const side = await pxOf(page, SIZE.headerButton);
  expect.soft(Math.round(b.height)).toBe(side);
  expect.soft(Math.round(b.width)).toBe(side);
  expect.soft(blinks(seen.frames, "bell")).toEqual([]);
});

test("F-activity.2 pointed at, the bell lights and stays put; its tooltip says the latest", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const rest = await styleOf(bell, "background-color");
  // The tooltip shows after its delay: the record closes once it's there.
  const seen = await observe(page, info, { bell }, async () => {
    await pointAt(page, bell);
    await expect.soft(page.getByRole("tooltip")).toHaveText("Activity: Ana joined, now, 3 new");
  });
  expect.soft(await styleOf(bell, "background-color")).not.toBe(rest);
  // The words and the count don't change on a hover.
  await expect.soft(bell).toHaveAccessibleName("Activity: Ana joined, now, 3 new");
  await expect.soft(activityList(page)).toHaveCount(0);
  expect.soft(drift(seen.frames, "bell")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "bell")).toEqual([]);
});

test("F-activity.3 a click opens the list from the bell's corner, newest first, the new ones marked, the count gone", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const list = activityList(page);
  const seen = await observe(page, info, { bell, list }, async () => {
    await openFrom(bell, list);
  });
  await expect.soft(list).toBeVisible();
  await expect.soft(list.getByRole("listitem")).toHaveText([/Ana joined/, /Rafa joined/, /Marina joined/]);
  // The three new ones are marked while the list is open.
  await expect.soft(list.locator("[data-unseen]")).toHaveCount(3);
  await expect.soft(bell).toHaveAccessibleName("Activity: Ana joined, now");
  await expect.soft(bell).toHaveAttribute("aria-expanded", "true");
  await expect.soft(list).toBeFocused();
  // Hung from the bell: its top-right corner under the bell's right edge, 400 px wide, inside the window.
  const b = await boxOf(bell);
  const l = await boxOf(list);
  expect.soft(Math.abs(l.x + l.width - (b.x + b.width))).toBeLessThan(1);
  expect.soft(Math.abs(l.y - (b.y + b.height) - (await pxOf(page, SIZE.popupGap)))).toBeLessThan(1);
  expect.soft(Math.abs(l.width - ACTIVITY_WIDTH)).toBeLessThan(1);
  expect.soft(inside(l, windowBox(page))).toBe(true);
  expect.soft(drift(seen.frames, "bell")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "bell")).toEqual([]);
});

test("F-activity.4 closing the list counts everything seen", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  await openFrom(bell, activityList(page));
  const seen = await observe(page, info, { bell }, async () => {
    await page.keyboard.press("Escape");
    await rolledUp(activityList(page));
  });
  await expect.soft(activityList(page)).toHaveCount(0);
  await expect.soft(bell).toHaveAccessibleName("Activity: Ana joined, now");
  await expect.soft(bell).toBeFocused();
  // Opened again, nothing is marked new.
  await openFrom(bell, activityList(page));
  await expect.soft(activityList(page).locator("[data-unseen]")).toHaveCount(0);
  expect.soft(blinks(seen.frames, "bell")).toEqual([]);
});

test("F-activity.5 a new event is counted on the bell, the bell staying put", async ({ page }, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  const seen = await observe(page, info, { bell: h.bell, people: h.people, me: h.me }, () => everyoneStops(page), {
    strip: 10,
    gap: 60,
  });
  // Three streams stopped: three more events, the latest in the bell.
  await expect.soft(h.bell).toHaveAccessibleName("Activity: Ana turned off their camera, now, 6 new");
  await expect.soft(h.bell.getByText("6", { exact: true })).toBeVisible();
  for (const n of ["bell", "people", "me"]) {
    expect.soft(drift(seen.frames, n)).toBeLessThan(1);
    expect.soft(blinks(seen.frames, n)).toEqual([]);
  }
});

test("F-activity.6 streams stopping and starting read in plain words", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  await everyoneStops(page);
  await marinaGoesLive(page);
  const list = activityList(page);
  await observe(page, info, { bell, list }, () => openFrom(bell, list));
  await expect
    .soft(list.getByRole("listitem"))
    .toHaveText([
      /Marina started sharing/,
      /Ana turned off their camera/,
      /Rafa stopped sharing/,
      /Marina stopped sharing/,
      /Ana joined/,
      /Rafa joined/,
      /Marina joined/,
    ]);
  // Marina's start is live and on my stage: a button marked Watching.
  const marina = list.getByRole("button", { name: "Marina started sharing: watching" });
  await expect.soft(marina).toBeVisible();
  await expect.soft(marina.getByText("Watching", { exact: true })).toBeVisible();
  // The stops aren't buttons: there's nothing to watch.
  await expect.soft(list.getByRole("button")).toHaveCount(1);
});

test("F-activity.7 a live stream's event shows WATCH when pointed at, and a click puts it on the stage", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  await everyoneStops(page);
  await marinaGoesLive(page);
  await iShareMyScreen(page);
  await expect.soft(page.getByRole("heading", { level: 2, name: "You" })).toBeVisible();
  const list = activityList(page);
  await openFrom(bell, list);
  const row = list.getByRole("button", { name: "Marina started sharing, now: watch" });
  const watch = row.getByText("WATCH", { exact: true });
  await expect.soft(watch).toBeHidden();
  await pointAt(page, row);
  await untilStill(row);
  await expect.soft(watch).toBeVisible();
  await expect.soft(row.locator("time")).toBeHidden();
  // A grey glass pill: no red.
  expect.soft(isGrey(await styleOf(watch, "background-color"))).toBe(true);
  const seen = await observe(page, info, { bell, row }, async () => {
    await row.click();
    await rolledUp(list);
  });
  await expect.soft(page.getByRole("heading", { level: 2, name: "Marina" })).toBeVisible();
  // The list closes; the keyboard stays on the bell.
  await expect.soft(list).toHaveCount(0);
  await expect.soft(bell).toBeFocused();
  expect.soft(drift(seen.frames, "bell")).toBeLessThan(1);
});

test("F-activity.8 an event that does nothing lights when pointed at, but isn't a button", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const list = activityList(page);
  await openFrom(bell, list);
  // Closed and opened again, so no row is marked new.
  await page.keyboard.press("Escape");
  await rolledUp(list);
  await openFrom(bell, list);
  const row = list.getByRole("listitem").filter({ hasText: "Rafa joined" }).locator("> div");
  const rest = await styleOf(row, "background-color");
  const seen = await observe(page, info, { row }, () => pointAt(page, row));
  await expect.soft(list.getByRole("button")).toHaveCount(0);
  // Lit as every row is, with the plain pointer: it does nothing yet.
  expect.soft(await styleOf(row, "background-color")).not.toBe(rest);
  expect.soft(await styleOf(row, "cursor")).not.toBe("pointer");
  await row.click();
  await expect.soft(list).toBeVisible();
  expect.soft(blinks(seen.frames, "row")).toEqual([]);
});

test("F-activity.9 it's one piece of glass, blurring on every frame of its opening and closing", async ({ page }) => {
  await openScene(page, "s=live");
  const list = activityList(page);
  const { broken, pieces } = await openAsGlass(page, headerOf(page).bell, list);
  expect.soft(pieces).toBe(1);
  expect.soft(broken).toEqual([]);
  const closing = await glassUnderBreakingParentsWhile(page, async () => {
    await page.keyboard.press("Escape");
    await rolledUp(list);
  });
  expect.soft(closing).toEqual([]);
});

test("F-activity.10 a time reads in whole units passed: 90 minutes ago is 1 h", async ({ page }, info) => {
  await openScene(page, "s=live");
  // The room's people joined at the scene's moment: 90 minutes on, the newest joined 90 minutes ago.
  await page.clock.setFixedTime(new Date(FIXED_TIME.getTime() + LATER_MS));
  const { bell } = headerOf(page);
  const list = activityList(page);
  await observe(page, info, { bell, list }, () => openFrom(bell, list));
  await expect.soft(list.getByRole("listitem").first().locator("time")).toHaveText("1 h");
});

test("F-activity.11 a comment on my profile is counted on the bell, and its notice opens my profile", async ({
  page,
}, info) => {
  await openScene(page, "s=live&comments=1");
  const { bell } = headerOf(page);
  await observe(page, info, { bell }, async () => {
    await commentArrives(page);
    await bell.and(page.getByRole("button", { name: /Rafa commented on your profile/ })).waitFor();
  });
  await openFrom(bell, activityList(page));
  const notice = activityList(page).getByRole("button", { name: /^Rafa commented on your profile/ });
  await expect.soft(notice).toBeVisible();
  await notice.click();
  const mine = page.getByRole("dialog", { name: "Henrique Brauveres" });
  await expect.soft(mine.getByRole("region", { name: "Comments" })).toContainText("Nice stream yesterday.");
  // A reply reads as one.
  await page.keyboard.press("Escape");
  await commentArrives(page, true);
  await expect.soft(bell).toHaveAccessibleName(/Rafa replied on your profile/);
});

test("F-activity.12 a long name inside a sentence is capped, whole in its tooltip", async ({ page }, info) => {
  await openScene(page, "s=live&long=1");
  await everyoneStops(page);
  // Her own name in the news: header.ts's marinaGoesLive waits for "Marina".
  await marinaStartsSharing(page);
  const { bell } = headerOf(page);
  await expect(bell).toHaveAccessibleName(/^Activity: Maria Eduarda Albuquerque Santos started sharing/);
  const list = activityList(page);
  await openFrom(bell, list);
  const row = list.getByRole("listitem").first();
  const name = nameIn(row, LONG_NAME);
  await observe(page, info, { row }, () => expectTipOnRest(page, name));
  await expectCut(name);
  await expect.soft(row).toContainText(`${LONG_NAME} started sharing`);
  // The tooltip says the name alone, not the sentence.
  await expect.soft(tipOf(page)).not.toContainText("started");
});

/** A colour with no hue: its red, green and blue within a few steps of each other. */
function isGrey(colour: string): boolean {
  const [r = 0, g = 0, b = 0] = (colour.match(/[\d.]+/g) ?? []).map(Number);
  return Math.max(r, g, b) - Math.min(r, g, b) <= 8;
}

/** Every colour shown in the list that has red's hue, with the element's mark: only the new-dots may. */
const redsIn = (list: Locator) =>
  list.evaluate((root) => {
    const red = (c: string) => {
      const [r = 0, g = 0, b = 0, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number);
      return a > 0.05 && r > 150 && r - Math.max(g, b) > 60;
    };
    return [root, ...root.querySelectorAll("*")].flatMap((el) => {
      const s = getComputedStyle(el);
      const colours = [s.color, s.backgroundColor, s.borderTopColor, s.fill, s.stroke].filter(red);
      // What paints: text, a background, or a drawing (an icon takes its colour from its holder).
      const drawn = el instanceof SVGElement || el.textContent?.trim() || s.backgroundColor !== "rgba(0, 0, 0, 0)";
      const painted = colours.length && drawn;
      return painted ? [el.hasAttribute("data-new-dot") ? "dot" : el.className || el.tagName] : [];
    });
  });

test("F-activity.13 the list grows from the bell's corner, its rows after; closing, the reverse", async ({ page }) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const list = activityList(page);
  let stop = await trackLive(page, CORNER_PARTS);
  await openFrom(bell, list);
  await untilStill(list);
  let frames = await stop();
  const glass = await boxOf(list.locator("> *"));
  const full = { w: glass.width, h: glass.height };
  expect.soft(cornerMoves(frames, glass.x + glass.width, glass.y)).toEqual([]);
  expect.soft(sizeTurns(frames, "grow")).toEqual([]);
  expect.soft(halfway(frames, full.w)).toBeGreaterThan(1);
  expect.soft(contentWhileGrowing(frames, full)).toEqual([]);
  // Closing: the rows go first, then it shrinks back into the corner.
  stop = await trackLive(page, CORNER_PARTS);
  await page.keyboard.press("Escape");
  await rolledUp(list);
  frames = await stop();
  expect.soft(cornerMoves(frames, glass.x + glass.width, glass.y)).toEqual([]);
  expect.soft(sizeTurns(frames, "shrink")).toEqual([]);
  expect.soft(contentWhileGrowing(frames, full)).toEqual([]);
  // With reduced motion, it's there at once.
  await page.emulateMedia({ reducedMotion: "reduce" });
  stop = await trackLive(page, CORNER_PARTS);
  await openFrom(bell, list);
  await untilStill(list);
  frames = await stop();
  expect.soft(halfway(frames, full.w)).toBe(0);
});

test("F-activity.14 each row is the person's face with its event's badge, their name, then what happened", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { bell } = headerOf(page);
  const list = activityList(page);
  await observe(page, info, { bell, list }, () => openFrom(bell, list));
  const row = list.getByRole("listitem").filter({ hasText: "Rafa joined" });
  await expect.soft(row.locator("[data-face] [data-initial], [data-face] img")).toHaveCount(1);
  await expect.soft(row.locator("[data-badge]")).toHaveCount(1);
  const who = await boxOf(row.locator("[data-line=who]"));
  const what = await boxOf(row.locator("[data-line=what]"));
  await expect.soft(row.locator("[data-line=who]")).toHaveText("Rafa");
  await expect.soft(row.locator("[data-line=what]")).toHaveText("joined");
  // Two lines: what happened under the name.
  expect.soft(what.y).toBeGreaterThan(who.y + who.height - 1);
  await expect.soft(row.locator("time")).toBeVisible();
});

test("F-activity.15 red only marks what's new; the stream on my stage says Watching in white", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  await everyoneStops(page);
  await marinaGoesLive(page);
  const { bell } = headerOf(page);
  const list = activityList(page);
  await observe(page, info, { bell, list }, () => openFrom(bell, list));
  // Seven events since the room opened, none seen yet: each with its dot.
  await expect.soft(list.locator("[data-unseen]")).toHaveCount(SEVEN_NEW);
  await expect.soft(list.locator("[data-new-dot]")).toHaveCount(SEVEN_NEW);
  const reds = await redsIn(list);
  expect.soft(reds.filter((r) => r !== "dot")).toEqual([]);
  // Marina's stream is on my stage: "Watching", white, no pill.
  const watching = list.getByRole("button", { name: /^Marina started sharing/ }).getByText("Watching");
  await expect.soft(watching).toBeVisible();
  expect.soft(await styleOf(watching, "color")).toBe("rgb(255, 255, 255)");
  // Seen: closed and opened again, no dot is left.
  await page.keyboard.press("Escape");
  await rolledUp(list);
  await openFrom(bell, list);
  await expect.soft(list.locator("[data-new-dot]")).toHaveCount(0);
});
