import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { blinks, drift } from "../support/frames.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { boxOf } from "../support/geometry.ts";
import { pxOf, SIZE } from "../support/looks.ts";
import { pointAt, pointAway } from "../support/pointer.ts";
import { HOVER_REST_MS, spend, untilStill, VOICE_LISTEN_MS } from "../support/timing.ts";
import { recordCueLooks, ringColours } from "../support/cue.ts";
import { myButtons } from "../settings/settings.ts";
import { wakeStage } from "../support/open.ts";
import {
  everyoneStops,
  headerOf,
  iShareMyScreen,
  openAsGlass,
  openFrom,
  peoplePanel,
  rolledUp,
  styleOf,
} from "./header.ts";
import { expectCut, expectTipOnRest, expectWhole, FITTING_NAME, LONG_NAME, nameIn, tipOf } from "../support/names.ts";

test("F-people.1 the button says how many are here, and lights when pointed at", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  await pointAway(page);
  await untilStill(people);
  const rest = await styleOf(people, "background-color");
  const seen = await observe(page, info, { people }, () => pointAt(page, people));
  await expect.soft(people).toHaveAccessibleName("4 people here");
  await expect.soft(people).toHaveText("4");
  await expect.soft(people).toHaveAttribute("aria-expanded", "false");
  expect.soft(await styleOf(people, "background-color")).not.toBe(rest);
  await expect.soft(peoplePanel(page)).toHaveCount(0);
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "people")).toEqual([]);
});

test("F-people.2 a click opens Here now: the seats, their bar and the queue", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  const seen = await observe(page, info, { people, panel }, async () => {
    await openFrom(people, panel);
  });
  await expect.soft(panel).toBeVisible();
  await expect.soft(panel.getByText("Seats", { exact: true })).toBeVisible();
  await expect.soft(panel.getByText("4 of 20 · 16 free")).toBeVisible();
  const bar = panel.getByRole("progressbar", { name: "Seats taken" });
  await expect.soft(bar).toHaveAttribute("value", "4");
  await expect.soft(bar).toHaveAttribute("max", "20");
  await expect.soft(panel.getByText("Nobody is waiting for a seat.")).toBeVisible();
  await expect.soft(people).toHaveAttribute("aria-expanded", "true");
  // 340 px wide, its right edge on the button's.
  const p = await boxOf(panel);
  const b = await boxOf(people);
  expect.soft(Math.round(p.width)).toBe(await pxOf(page, SIZE.dropdown));
  expect.soft(Math.abs(p.x + p.width - (b.x + b.width))).toBeLessThan(1.5);
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "people")).toEqual([]);
});

test("F-people.3 who's here: the sharers first, then me, each with what they do", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  await observe(page, info, { people, panel }, () => openFrom(people, panel));
  await expect
    .soft(panel.getByRole("listitem"))
    .toHaveText([
      /^Marina's profile:\s*Marina\s*Sharing their screen$/,
      /^Rafa's profile:\s*Rafa\s*Sharing their screen$/,
      /^Ana's profile:\s*Ana\s*Sharing their camera$/,
      /^Your profile:\s*Henrique\s*\(you\)\s*Watching Marina$/,
    ]);
});

test("F-people.4 a person pointed at lights up, and a click opens their profile beside the list", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  await openFrom(people, panel);
  const row = panel.getByRole("button", { name: "Marina's profile" });
  const rest = await styleOf(row, "background-color");
  const popup = page.getByRole("dialog", { name: "Marina's profile" });
  const seen = await observe(page, info, { row }, async () => {
    await pointAt(page, row);
    expect.soft(await styleOf(row, "background-color")).not.toBe(rest);
    expect.soft(await styleOf(row, "cursor")).toBe("pointer");
    await row.click();
    await popup.waitFor();
    await untilStill(popup);
  });
  // Beside the list, which stays open.
  await expect.soft(panel).toBeVisible();
  const l = await boxOf(panel);
  const pop = await boxOf(popup);
  expect.soft(pop.x + pop.width <= l.x + 1 || pop.x >= l.x + l.width - 1).toBe(true);
  expect.soft(blinks(seen.frames, "row")).toEqual([]);
});

test("F-people.5 when everyone stops, the lines say so", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  await everyoneStops(page);
  await observe(page, info, { people, panel }, () => openFrom(people, panel));
  await expect.soft(panel.getByText(/^Sharing /)).toHaveCount(0);
  // Nobody is live, so nobody watches anyone: everyone is just in the room.
  await expect.soft(panel.getByText(/^Watching /)).toHaveCount(0);
  await expect.soft(panel.getByRole("listitem").filter({ hasText: "(you)" })).toBeVisible();
  // My own row comes first once nobody shares.
  await expect.soft(panel.getByRole("listitem").first()).toContainText("Henrique");
});

test("F-people.6 Escape closes it and the focus goes back to the button", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  await people.focus();
  await page.keyboard.press("Enter");
  await peoplePanel(page).waitFor();
  await untilStill(peoplePanel(page));
  const seen = await observe(page, info, { people }, async () => {
    await page.keyboard.press("Escape");
    await rolledUp(peoplePanel(page));
  });
  await expect.soft(peoplePanel(page)).toHaveCount(0);
  await expect.soft(people).toHaveAttribute("aria-expanded", "false");
  await expect.soft(people).toBeFocused();
  await expect.soft(people).toHaveAccessibleName("4 people here");
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
});

test("F-people.7 it's one piece of glass, blurring on every frame of its unroll", async ({ page }) => {
  await openScene(page, "s=live");
  const { broken, pieces } = await openAsGlass(page, headerOf(page).people, peoplePanel(page));
  expect.soft(pieces).toBe(1);
  expect.soft(broken).toEqual([]);
});

test("F-people.8 while my voice is sent, my face in the list turns green, nobody else's", async ({ page }, info) => {
  await openScene(page, "s=live");
  await iShareMyScreen(page);
  await wakeStage(page);
  await myButtons(page).voice.click();
  await page.getByRole("button", { name: "Mute your voice" }).waitFor();
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  await openFrom(people, panel);
  const mine = panel.getByRole("listitem").filter({ hasText: "(you)" }).locator("[data-ring]");
  const marina = panel.getByRole("listitem").filter({ hasText: "Marina" }).locator("[data-ring]");
  const stop = await recordCueLooks(page, { mine, marina }, "");
  await observe(page, info, { mine, marina }, () => spend(page, VOICE_LISTEN_MS));
  const frames = await stop();
  const ringColour = await ringColours(page);
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.mine!)))).toEqual(new Set(["red", "green"]));
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.marina!)))).toEqual(new Set(["red"]));
});

test("F-people.9 a long name in Here now is cut, and says itself whole in its tooltip on a rest or on Tab", async ({
  page,
}, info) => {
  await openScene(page, "s=live&long=1");
  const { people } = headerOf(page);
  const panel = peoplePanel(page);
  await openFrom(people, panel);
  const row = panel.getByRole("button", { name: `${LONG_NAME}'s profile` });
  const name = nameIn(row, LONG_NAME);
  await observe(page, info, { row }, () => expectTipOnRest(page, row));
  await expectCut(name);
  await expectWhole(nameIn(panel, FITTING_NAME));
  // A name that fits has none.
  await restOnFitting(page, panel);
  // The keyboard's focus says it too.
  await pointAway(page);
  await page.keyboard.press("Shift");
  await row.focus();
  await expect.soft(tipOf(page)).toHaveText(LONG_NAME);
});

/** Resting on a row whose name fits shows no tooltip. */
async function restOnFitting(page: Page, panel: Locator) {
  await pointAt(page, panel.getByRole("button", { name: `${FITTING_NAME}'s profile` }));
  await spend(page, HOVER_REST_MS);
  await expect.soft(tipOf(page)).toHaveCount(0);
}
