import { expect, test } from "../support/fixtures.ts";
import { startMine } from "../support/start.ts";
import { blinks, drift } from "../support/frames.ts";
import { observe } from "../support/observe.ts";
import { boxOf, inside, overlap, windowBox } from "../support/geometry.ts";
import { everyoneStops, iRename, marinaChanges, marinaGoesLive, requestsSoFar } from "../support/harness.ts";
import { spend } from "../support/timing.ts";
import { openScene, wakeStage } from "../support/open.ts";
import { REPORT_STILL_MS } from "../../src/features/room/stores/room-session/constants/watch-report.constants.ts";
import { AFTER_EVENT, roomOf } from "./room.ts";

test("F-room.1 the room fills the window: header, stage and footer, nothing to scroll", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { header, middle, stage, footer } = roomOf(page);
  await observe(page, info, { header, stage, footer }, () => wakeStage(page));
  const win = windowBox(page);
  const [h, m, s, f] = await Promise.all([boxOf(header), boxOf(middle), boxOf(stage), boxOf(footer)]);
  expect.soft(Math.abs(h.y)).toBeLessThan(1);
  expect.soft(Math.abs(f.y + f.height - win.height)).toBeLessThan(1);
  expect.soft(h.y + h.height).toBeLessThanOrEqual(m.y + 0.5);
  expect.soft(m.y + m.height).toBeLessThanOrEqual(f.y + 0.5);
  expect.soft(inside(s, m)).toBe(true);
  expect.soft(overlap(h, f)).toBe(false);
  const scroll = await page.evaluate(() => ({
    down: document.documentElement.scrollHeight - window.innerHeight,
    across: document.documentElement.scrollWidth - window.innerWidth,
  }));
  expect.soft(scroll.down).toBeLessThanOrEqual(0);
  expect.soft(scroll.across).toBeLessThanOrEqual(0);
});

test("F-room.2 with a seat, the room opens straight away, never the queue", async ({ page }, info) => {
  await openScene(page, "s=empty");
  const { stage } = roomOf(page);
  const full = page.getByRole("heading", { name: "The room is full" });
  await observe(page, info, { stage, full }, () => wakeStage(page));
  await expect.soft(stage).toBeVisible();
  await expect.soft(page.getByRole("heading", { name: "Nobody is sharing yet" })).toBeVisible();
  await expect.soft(page.getByText("Marina and Rafa are here.")).toBeVisible();
  await expect.soft(full).toHaveCount(0);
  await expect.soft(page.getByText("Looking for a seat…")).toHaveCount(0);
  await expect.soft(page.getByRole("button", { name: "3 people here" })).toBeVisible();
});

test("F-room.3 someone going live appears on the stage by itself, the page around it still", async ({ page }, info) => {
  await openScene(page, "s=empty");
  const { header, stage, footer } = roomOf(page);
  const video = stage.getByLabel("Marina's shared screen");
  const seen = await observe(page, info, { header, footer, video }, async () => {
    await marinaGoesLive(page);
    await expect(video).toBeVisible(AFTER_EVENT);
  });
  await expect.soft(video).toBeVisible();
  await expect.soft(stage.getByRole("heading", { name: "Marina", level: 2 })).toBeVisible();
  await expect.soft(page.getByRole("figure", { name: "1 of 6 live, 5 seats open" })).toBeVisible();
  await expect.soft(page.getByRole("heading", { name: "Nobody is sharing yet" })).toHaveCount(0);
  for (const part of ["header", "footer"]) {
    expect.soft(drift(seen.frames, part)).toBeLessThan(1);
    expect.soft(blinks(seen.frames, part)).toEqual([]);
  }
});

test("F-room.4 everyone stopping empties the stage by itself, the page around it still", async ({ page }, info) => {
  await openScene(page, "s=live");
  await wakeStage(page);
  const { header, stage, footer } = roomOf(page);
  const nobody = page.getByRole("heading", { name: "Nobody is sharing yet" });
  const seen = await observe(page, info, { header, footer, nobody }, async () => {
    await everyoneStops(page);
    await expect(nobody).toBeVisible(AFTER_EVENT);
  });
  await expect.soft(nobody).toBeVisible();
  await expect.soft(stage.locator("video")).toHaveCount(0);
  await expect.soft(page.getByRole("figure", { name: "0 of 6 live, 6 seats open" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: /^Watch / })).toHaveCount(0);
  for (const part of ["header", "footer"]) {
    expect.soft(drift(seen.frames, part)).toBeLessThan(1);
    expect.soft(blinks(seen.frames, part)).toEqual([]);
  }
});

test("F-room.5 what I watch is told to the room: the people drawer says whom I watch", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { stage } = roomOf(page);
  const watch = page.getByRole("button", { name: "Watch Rafa · screen" });
  await observe(page, info, { watch }, async () => {
    await watch.click();
    await expect(stage.getByLabel("Rafa's shared screen")).toBeVisible();
  });
  await expect.soft(stage.getByRole("heading", { name: "Rafa", level: 2 })).toBeVisible();
  // Reported after a second of stillness, then back as the room's event: my line says Rafa.
  await page.getByRole("button", { name: /people here/ }).click();
  const mine = page
    .getByRole("complementary", { name: "People in this room" })
    .getByRole("listitem")
    .filter({ hasText: "(you)" });
  await expect.soft(mine).toContainText("Watching Rafa", { timeout: AFTER_EVENT.timeout + REPORT_STILL_MS });
});

test("F-room.6 my own screen goes live and is counted by the room, and stops the same way", async ({ page }, info) => {
  await openScene(page, "s=empty");
  const { stage } = roomOf(page);
  const share = page.getByRole("button", { name: "Go live" });
  const mine = stage.getByLabel("Your shared screen");
  await observe(page, info, { share, mine }, async () => {
    await startMine(page, "screen");
    await expect(mine).toBeVisible(AFTER_EVENT);
  });
  await expect.soft(mine).toBeVisible();
  await expect.soft(page.getByRole("figure", { name: "1 of 6 live, 5 seats open" })).toBeVisible(AFTER_EVENT);
  await wakeStage(page);
  await page.getByRole("button", { name: "Stop sharing your screen" }).click();
  await expect.soft(mine).toHaveCount(0, AFTER_EVENT);
  await expect.soft(page.getByRole("figure", { name: "0 of 6 live, 6 seats open" })).toBeVisible(AFTER_EVENT);
  await expect.soft(page.getByRole("heading", { name: "Nobody is sharing yet" })).toBeVisible();
});

/** A small picture for Marina, drawn in the page (no network). */
const MARINA_PICTURE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#3a7"/></svg>',
  );
/** Longer than the room's old poll (2 s) and its seat retry, three times over: a timer would have asked by now. */
const QUIET_MS = 6000;

test("F-room.7 nothing is asked of the API without an action: the room only listens", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { stage } = roomOf(page);
  await observe(page, info, { stage }, () => wakeStage(page));
  await spend(page, REPORT_STILL_MS + AFTER_EVENT.timeout);
  const before = await requestsSoFar(page);
  await spend(page, QUIET_MS);
  expect.soft((await requestsSoFar(page)).slice(before.length)).toEqual([]);
});

test("F-room.8 a rename and a new picture reach the room at once: the stage and the people drawer", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { stage } = roomOf(page);
  // Marina's screen is on the stage: the longest sharing.
  // The room says whole names: "Nina Souza".
  const heading = stage.getByRole("heading", { name: "Nina Souza", exact: true, level: 2 });
  await observe(page, info, { stage }, async () => {
    await marinaChanges(page, "Nina Souza", MARINA_PICTURE);
    await expect(heading).toBeVisible(AFTER_EVENT);
  });
  await expect.soft(heading).toBeVisible();
  await expect.soft(stage.locator(`img[src="${MARINA_PICTURE}"]`).first()).toBeVisible();
  await page.getByRole("button", { name: /people here/ }).click();
  const here = page.getByRole("complementary", { name: "People in this room" });
  await expect.soft(here.getByRole("button", { name: /^Nina Souza's profile/ })).toBeVisible();
  await expect.soft(here.locator(`img[src="${MARINA_PICTURE}"]`)).toHaveCount(1);
});

test("F-room.9 my own rename reaches my room at once: the people drawer and my menu", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { header } = roomOf(page);
  await observe(page, info, { header }, async () => {
    await iRename(page, "Nina Souza");
    await page.getByRole("button", { name: /people here/ }).click();
  });
  const here = page.getByRole("complementary", { name: "People in this room" });
  await expect.soft(here.getByRole("button", { name: /^Your profile: Nina Souza \(you\)/ })).toBeVisible(AFTER_EVENT);
  await expect.soft(here.getByText("Henrique", { exact: false })).toHaveCount(0);
});
