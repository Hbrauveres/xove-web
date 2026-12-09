import type { Locator, Page, TestInfo } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { blinks, drift } from "../support/frames.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { computed, LOOK, ROW_AND_CARD_PX, typeOf, widthOf } from "../support/looks.ts";
import { boxOf, inside } from "../support/geometry.ts";
import { pointAt, pointAway } from "../support/pointer.ts";
import { voiceOn } from "../support/harness.ts";
import { HOVER_REST_MS, spend, untilStill, VOICE_LISTEN_MS } from "../support/timing.ts";
import { recordCueLooks, ringColours } from "../support/cue.ts";
import { myButtons } from "../settings/settings.ts";
import { wakeStage } from "../support/open.ts";
import { stageOf } from "../support/stage.ts";
import {
  everyoneStops,
  headerOf,
  iShareMyScreen,
  openAsGlass,
  openFrom,
  peopleDrawer,
  placeOf,
  rolledUp,
  shapeSteps,
  styleOf,
} from "./header.ts";
import { trackLive } from "../support/track-live.ts";
import {
  between,
  drawerBeforeCard,
  glided,
  contentWhileMoving,
  DRAWER_PARTS,
  drawerWhileStageMoves,
  firstGrowth,
  PLACE,
  shapeLost,
  shownBeforeSettled,
  topMoves,
  turns,
} from "./drawer-motion.ts";
import { expectCut, expectTipOnRest, expectWhole, FITTING_NAME, LONG_NAME, nameIn, tipOf } from "../support/names.ts";

/** A profile's wait with `&profiles=slow`, less a margin: the card mustn't grow before it. */
const SLOW_PROFILE_WAIT = 1000;

/** A row opening into its card, and a card folding into its row, step by step. */
const OPENING = ["out", "wait", "glide", "in", "idle"];
const FOLDING = ["out", "glide", "in", "idle"];

/** The drawer opened from the people button, settled. */
async function openDrawer(page: Page): Promise<Locator> {
  const drawer = peopleDrawer(page);
  await openFrom(headerOf(page).people, drawer);
  return drawer;
}

/** The drawer opened on its Chat tab, recorded as it switches. */
async function openChat(page: Page, info: TestInfo): Promise<{ drawer: Locator; chat: Locator }> {
  await openScene(page, "s=live");
  const drawer = await openDrawer(page);
  const chat = drawer.getByRole("tab", { name: "Chat" });
  await observe(page, info, { drawer }, async () => {
    await chat.click();
    await untilStill(drawer);
  });
  return { drawer, chat };
}

/** A section's rows, as a screen reader reads them. */
const rowsOf = (drawer: Locator, section: "On screen" | "Watching") =>
  drawer.getByRole("list", { name: section }).getByRole("listitem");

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
  await expect.soft(peopleDrawer(page)).toHaveCount(0);
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "people")).toEqual([]);
});

test("F-people.2 a click opens the drawer beside the stage, with the seats", async ({ page }, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const stage = stageOf(page);
  await untilStill(stage);
  const before = await boxOf(stage);
  const drawer = peopleDrawer(page);
  const seen = await observe(page, info, { people, drawer }, () => openFrom(people, drawer));
  await untilStill(stage);
  await expect.soft(people).toHaveAttribute("aria-expanded", "true");
  await expect.soft(drawer.getByRole("heading", { name: "Seats" })).toBeVisible();
  const seats = drawer.getByRole("meter", { name: "Seats taken" });
  await expect.soft(seats).toHaveAttribute("aria-valuetext", "4 of 20 seats taken");
  await expect.soft(drawer.getByText("/20")).toHaveText("4/20");
  await expect.soft(drawer.getByText("Nobody is waiting for a seat.")).toBeVisible();
  // Beside the stage, at the room's right: the stage moves left, keeps its width (4 px at most), nothing covers it.
  const after = await boxOf(stage);
  const d = await boxOf(drawer);
  expect.soft(after.width).toBeGreaterThanOrEqual(before.width - 4);
  expect.soft(d.x).toBeGreaterThanOrEqual(after.x + after.width);
  expect.soft(d.x + d.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
  expect.soft(blinks(seen.frames, "people")).toEqual([]);
});

test("F-people.3 On screen, the stage's first, then Watching, me first, each with their line", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const drawer = peopleDrawer(page);
  await observe(page, info, { drawer }, () => openFrom(headerOf(page).people, drawer));
  await expect
    .soft(rowsOf(drawer, "On screen"))
    .toHaveText([
      /^Marina's profile:\s*Marina\s*Screen · [\d:]+\s*LIVE$/,
      /^Rafa's profile:\s*Rafa\s*Screen · [\d:]+\s*LIVE$/,
      /^Ana's profile:\s*Ana\s*Camera · [\d:]+\s*LIVE$/,
    ]);
  await expect.soft(rowsOf(drawer, "Watching")).toHaveText([/^Your profile:\s*Henrique\s*\(you\)\s*Watching Marina$/]);
});

test("F-people.4 a person pointed at only lights; a click unfolds their card in place", async ({ page }, info) => {
  await openScene(page, "s=live");
  const drawer = await openDrawer(page);
  const row = drawer.getByRole("button", { name: /^Marina's profile/ });
  const rest = await styleOf(row, "background-color");
  const card = drawer.getByRole("article", { name: "Marina's profile" });
  const seen = await observe(page, info, { row }, async () => {
    await pointAt(page, row);
    await spend(page, HOVER_REST_MS);
    expect.soft(await styleOf(row, "background-color")).not.toBe(rest);
    expect.soft(await styleOf(row, "cursor")).toBe("pointer");
    await expect.soft(card).toHaveCount(0);
    await row.click();
    await card.waitFor();
    await untilStill(card);
  });
  // In the row's place, inside the drawer; no popup over the room.
  const c = await boxOf(card);
  const d = await boxOf(drawer);
  expect.soft(c.x).toBeGreaterThanOrEqual(d.x);
  expect.soft(c.x + c.width).toBeLessThanOrEqual(d.x + d.width);
  await expect.soft(page.getByRole("dialog", { name: "Marina's profile" })).toHaveCount(0);
  expect.soft(blinks(seen.frames, "row")).toEqual([]);
  // Her previous names hang past the card and the list: nothing clips them, the last one reached at its middle.
  await card.getByRole("button", { name: "Previous names" }).click();
  const last = card.getByRole("region", { name: "Previous names" }).getByRole("listitem").last();
  await expect.soft(last).toBeVisible();
  const reached = await last.evaluate((item) => {
    const r = item.getBoundingClientRect();
    return item.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
  expect.soft(reached).toBe(true);
  // And it stays inside the window, 8 px from its edge, though its arrow sits near it.
  const panel = await boxOf(card.getByRole("region", { name: "Previous names" }));
  expect.soft(panel.x + panel.width).toBeLessThanOrEqual(page.viewportSize()!.width - 8);
});

test("F-people.5 when everyone stops, everyone is hanging around", async ({ page }, info) => {
  await openScene(page, "s=live");
  await everyoneStops(page);
  const drawer = peopleDrawer(page);
  await observe(page, info, { drawer }, () => openFrom(headerOf(page).people, drawer));
  await expect.soft(drawer.getByRole("heading", { name: /On screen/ })).toHaveCount(0);
  await expect.soft(rowsOf(drawer, "Watching")).toHaveCount(4);
  for (const row of await rowsOf(drawer, "Watching").all()) await expect.soft(row).toContainText("Hanging around");
  await expect.soft(rowsOf(drawer, "Watching").first()).toContainText("Henrique (you)");
});

test("F-people.6 the up arrow, the button again or Escape inside folds it, the focus back on the button", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const drawer = await openDrawer(page);
  // The up arrow.
  await observe(page, info, { people }, async () => {
    await drawer.getByRole("button", { name: "Fold the people" }).click();
    await rolledUp(drawer);
  });
  await expect.soft(people).toHaveAttribute("aria-expanded", "false");
  await expect.soft(people).toBeFocused();
  // The button again.
  await openFrom(people, drawer);
  await people.click();
  await rolledUp(drawer);
  // Escape with the focus inside it.
  await openFrom(people, drawer);
  await drawer.getByRole("tab", { name: /^People/ }).focus();
  await page.keyboard.press("Escape");
  await rolledUp(drawer);
  await expect.soft(people).toBeFocused();
  await expect.soft(people).toHaveAccessibleName("4 people here");
});

test("F-people.7 it's one piece of glass, blurring on every frame of its opening", async ({ page }) => {
  await openScene(page, "s=live");
  const { broken, pieces } = await openAsGlass(page, headerOf(page).people, peopleDrawer(page));
  expect.soft(pieces).toBe(1);
  expect.soft(broken).toEqual([]);
});

test("F-people.8 while my voice is sent, my face in the drawer turns green; a silent person's stays red", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  await iShareMyScreen(page);
  await wakeStage(page);
  await myButtons(page).voice.click();
  await page.getByRole("button", { name: "Mute your voice" }).waitFor();
  const drawer = await openDrawer(page);
  const mine = rowsOf(drawer, "On screen").filter({ hasText: "(you)" }).locator("[data-ring]");
  const marina = rowsOf(drawer, "On screen").filter({ hasText: "Marina" }).locator("[data-ring]");
  const stop = await recordCueLooks(page, { mine, marina }, "");
  await observe(page, info, { mine, marina }, () => spend(page, VOICE_LISTEN_MS));
  const frames = await stop();
  const ringColour = await ringColours(page);
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.mine!)))).toEqual(new Set(["red", "green"]));
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.marina!)))).toEqual(new Set(["red"]));
});

test("F-people.9 a long name in the drawer is cut, and says itself whole in its tooltip on a rest or on Tab", async ({
  page,
}, info) => {
  await openScene(page, "s=live&long=1");
  const drawer = await openDrawer(page);
  const row = drawer.getByRole("button", { name: `${LONG_NAME}'s profile` });
  const name = nameIn(row, LONG_NAME);
  await observe(page, info, { row }, () => expectTipOnRest(page, row));
  await expectCut(name);
  await expectWhole(nameIn(drawer, FITTING_NAME));
  // Cut, the row stays inside the list: nothing at its end (LIVE) runs past the drawer.
  const list = await boxOf(drawer.getByRole("region", { name: "People here" }));
  for (const each of await drawer.getByRole("listitem").all()) expect.soft(inside(await boxOf(each), list)).toBe(true);
  // A name that fits has none.
  await restOnFitting(page, drawer);
  // The keyboard's focus says it too.
  await pointAway(page);
  await page.keyboard.press("Shift");
  await row.focus();
  await expect.soft(tipOf(page)).toHaveText(LONG_NAME);
});

test("F-people.10 past 8 people Find a name filters the list; the waiting line stays put while it scrolls", async ({
  page,
}, info) => {
  await openScene(page, "s=live&crowd=1");
  const drawer = await openDrawer(page);
  const list = drawer.getByRole("region", { name: "People here" });
  const waiting = drawer.getByText("Nobody is waiting for a seat.");
  // A card open, so the list is longer than the drawer at every size.
  await drawer.getByRole("button", { name: /^Veres's profile/ }).click();
  await drawer.getByRole("article", { name: "Veres's profile" }).waitFor();
  await untilStill(list);
  const at = await boxOf(waiting);
  await observe(page, info, { list, waiting }, async () => {
    await list.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await untilStill(list);
  });
  expect.soft(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect.soft(Math.abs((await boxOf(waiting)).y - at.y)).toBeLessThan(1);
  await drawer.getByRole("button", { name: "Fold Veres's profile" }).click();
  await drawer.getByRole("searchbox", { name: "Find a name" }).fill("ca");
  await expect.soft(rowsOf(drawer, "Watching")).toHaveText([/Caio/]);
  await expect.soft(drawer.getByRole("heading", { name: /On screen/ })).toHaveCount(0);
});

test("F-people.11 the Chat tab says the chat isn't available yet", async ({ page }, info) => {
  const { drawer, chat } = await openChat(page, info);
  await expect.soft(chat).toHaveAttribute("aria-selected", "true");
  await expect.soft(drawer.getByText("The room's chat isn't available yet.")).toBeVisible();
});

test("F-people.12 one card at a time: a switch folds the first, then unfolds the second, step by step", async ({
  page,
}, info) => {
  await openScene(page, "s=live&crowd=1");
  const drawer = await openDrawer(page);
  const veres = placeOf(drawer, "Veres");
  const lu = placeOf(drawer, "Lu");
  const opening = await shapeSteps(veres, async () => {
    await drawer.getByRole("button", { name: /^Veres's profile/ }).click();
    await drawer.getByRole("article", { name: "Veres's profile" }).waitFor();
    await untilStill(veres);
  });
  expect.soft(opening).toEqual(OPENING);
  let folding: string[] = [];
  const unfolding = await shapeSteps(lu, async () => {
    folding = await shapeSteps(veres, async () => {
      await observe(page, info, { drawer }, async () => {
        await drawer.getByRole("button", { name: /^Lu's profile/ }).click();
        await drawer.getByRole("article", { name: "Lu's profile" }).waitFor();
        await untilStill(lu);
      });
    });
  });
  expect.soft(folding).toEqual(FOLDING);
  expect.soft(unfolding).toEqual(OPENING);
  await expect.soft(drawer.getByRole("article")).toHaveCount(1);
});

test("F-people.13 Enter on a row puts the focus in its card; Escape folds it back to the row, then the drawer", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const { people } = headerOf(page);
  const drawer = await openDrawer(page);
  const row = drawer.getByRole("button", { name: /^Rafa's profile/ });
  await row.focus();
  await observe(page, info, { drawer }, async () => {
    await page.keyboard.press("Enter");
    await drawer.getByRole("article", { name: "Rafa's profile" }).waitFor();
    await untilStill(drawer);
  });
  await expect.soft(drawer.getByRole("button", { name: "Open Rafa's profile" })).toBeFocused();
  await page.keyboard.press("Escape");
  await drawer.getByRole("article").waitFor({ state: "detached" });
  await expect.soft(drawer.getByRole("button", { name: /^Rafa's profile/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await rolledUp(drawer);
  await expect.soft(people).toBeFocused();
});

/** Resting on a row whose name fits shows no tooltip. */
async function restOnFitting(page: Page, drawer: Locator) {
  await pointAt(page, drawer.getByRole("button", { name: `${FITTING_NAME}'s profile` }));
  await spend(page, HOVER_REST_MS);
  await expect.soft(tipOf(page)).toHaveCount(0);
}

test("F-people.14 the stage's light glows behind the drawer's glass, never over its faces", async ({ page }, info) => {
  await openScene(page, "s=live&crowd=1");
  const drawer = await openDrawer(page);
  await page.locator('canvas[class*="_light_"]').waitFor();
  // Someone else's face, beside the stage: mine moves with my voice.
  const face = rowsOf(drawer, "Watching").filter({ hasText: "Veres" }).locator('[aria-hidden="true"]').first();
  await observe(page, info, { drawer }, async () => {
    await untilStill(drawer);
  });
  // The middle of the face, once the drawer has slid in, clear of its round edge: only the face shows there.
  const box = await boxOf(face);
  const middle = { x: box.x + box.width / 2 - 4, y: box.y + box.height / 2 - 4, width: 8, height: 8 };
  const lit = await page.screenshot({ clip: middle });
  await page.addStyleTag({ content: 'canvas[class*="_light_"] { visibility: hidden !important; }' });
  const unlit = await page.screenshot({ clip: middle });
  expect.soft(lit.equals(unlit), "the face looks the same with the stage's light on and off").toBe(true);
});

test("F-people.15 the drawer is lighter glass than a popup, its quiet words lighter to match", async ({
  page,
}, info) => {
  const { drawer } = await openChat(page, info);
  await expect.soft(drawer).toHaveCSS("background-color", await computed(page, "background-color", LOOK.panelDrawer));
  await expect
    .soft(drawer.getByText("The room's chat isn't available yet."))
    .toHaveCSS("color", await computed(page, "color", LOOK.mutedOnDrawer));
});

test("F-people.16 a live person's photo wears the red ring, in the row and in the card it unfolds", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const drawer = await openDrawer(page);
  const row = rowsOf(drawer, "On screen").filter({ hasText: "Marina" });
  const face = row.locator("[data-ring]");
  await observe(page, info, { drawer }, () => pointAway(page));
  const ringColour = await ringColours(page);
  await expect.soft(face.locator("img")).toBeVisible();
  expect.soft(ringColour(await face.evaluate((el) => getComputedStyle(el).boxShadow))).toBe("red");
  // Unfolded, her card's face wears it too.
  await row.getByRole("button").first().click();
  const card = drawer.getByRole("article", { name: "Marina's profile" });
  await card.waitFor();
  await untilStill(drawer);
  const cardFace = card.locator("[data-ring]");
  await expect.soft(cardFace.locator("img")).toBeVisible();
  expect.soft(ringColour(await cardFace.evaluate((el) => getComputedStyle(el).boxShadow))).toBe("red");
});

test("F-people.17 someone I hear talking turns green in the drawer; muted by me, they stay red", async ({
  page,
}, info) => {
  // Rafa live with his photo, his voice on and talking on its pattern; Marina on the stage, silent.
  await openScene(page, "s=live&panel=1");
  await voiceOn(page, 3);
  // A preview's voice plays once I turn it on, from its row (until then I don't hear him: no green).
  const preview = page.getByRole("button", { name: "Watch Rafa · screen" });
  await pointAt(page, preview);
  await page.getByRole("button", { name: "Unmute Rafa's voice" }).click();
  const drawer = await openDrawer(page);
  const rafa = rowsOf(drawer, "On screen").filter({ hasText: "Rafa" }).locator("[data-ring]");
  const marina = rowsOf(drawer, "On screen").filter({ hasText: "Marina" }).locator("[data-ring]");
  const ringColour = await ringColours(page);
  const heard = await recordCueLooks(page, { rafa, marina }, "");
  await observe(page, info, { rafa, marina }, () => spend(page, VOICE_LISTEN_MS));
  const frames = await heard();
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.rafa!)))).toEqual(new Set(["red", "green"]));
  expect.soft(new Set(frames.map((f) => ringColour(f.looks.marina!)))).toEqual(new Set(["red"]));
  // Muted from his preview: he talks on, and his face stays red.
  await pointAt(page, preview);
  await page.getByRole("button", { name: "Mute Rafa's voice" }).click();
  await pointAway(page);
  const muted = await recordCueLooks(page, { rafa }, "");
  await spend(page, VOICE_LISTEN_MS);
  expect.soft(new Set((await muted()).map((f) => ringColour(f.looks.rafa!)))).toEqual(new Set(["red"]));
});

/** Marina's place in the open drawer, marked for `trackLive`, and its height as a row. */
async function markMarina(drawer: Locator): Promise<number> {
  const place = placeOf(drawer, "Marina").first();
  await place.evaluate((el) => el.setAttribute("data-tracked", "place"));
  return (await boxOf(place)).height;
}

/** Marina's card unfolded from her row, at rest. */
async function unfoldMarina(drawer: Locator): Promise<void> {
  await drawer
    .getByRole("button", { name: /^Marina's profile/ })
    .first()
    .click();
  await cardSettled(drawer);
}

/** Marina's card unfolded, at rest: its last step reached and its fades ended (a busy machine lags them). */
async function cardSettled(drawer: Locator): Promise<void> {
  await drawer.getByRole("article", { name: "Marina's profile" }).waitFor();
  const place = drawer.locator(PLACE.place);
  await place.and(drawer.page().locator('[data-phase="idle"]')).waitFor();
  await untilStill(place);
}

/** Marina's row blank, waiting for her profile. */
const waiting = (drawer: Locator) =>
  drawer.locator(PLACE.place).and(drawer.page().locator('[data-phase="wait"]')).waitFor();

/** The shine's animations running in the page. */
const shines = (page: Page) =>
  page.evaluate(
    () => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName.includes("shine")).length,
  );

test("F-people.18 the drawer drops from its button: the stage slides first, then it unrolls, then its content", async ({
  page,
}) => {
  await openScene(page, "s=live");
  const stage = stageOf(page);
  await untilStill(stage);
  let stop = await trackLive(page, DRAWER_PARTS);
  const drawer = peopleDrawer(page);
  await openFrom(headerOf(page).people, drawer);
  await untilStill(stage);
  await expect(drawer.getByRole("tablist")).toBeVisible();
  await spend(page, HOVER_REST_MS);
  let frames = await stop();
  const open = (await boxOf(drawer)).height;
  // The stage slides with the drawer folded; then the drawer grows down from its top, its content hidden.
  expect.soft(drawerWhileStageMoves(frames)).toEqual([]);
  expect.soft(topMoves(frames)).toEqual([]);
  expect.soft(turns(frames, "drawer", "grow")).toEqual([]);
  expect.soft(glided(frames, "unroll", "grid-template-rows")).toBe(true);
  expect.soft(contentWhileMoving(frames, open)).toEqual([]);
  // Folding: the content goes first, then the drawer rolls up, and only then the stage slides back.
  stop = await trackLive(page, DRAWER_PARTS);
  await drawer.getByRole("button", { name: "Fold the people" }).click();
  // Hidden from the click on, the drawer stays in the page until it has rolled up and the stage is back.
  await page.locator(DRAWER_PARTS.drawer).waitFor({ state: "detached" });
  await untilStill(stage);
  frames = await stop();
  expect.soft(drawerWhileStageMoves(frames)).toEqual([]);
  expect.soft(turns(frames, "drawer", "shrink")).toEqual([]);
  expect.soft(glided(frames, "unroll", "grid-template-rows")).toBe(true);
  expect.soft(contentWhileMoving(frames, open)).toEqual([]);
  // With a card open, the card folds into its row first, then the drawer.
  await openFrom(headerOf(page).people, drawer);
  const row = await markMarina(drawer);
  await unfoldMarina(drawer);
  stop = await trackLive(page, { ...DRAWER_PARTS, place: PLACE.place });
  await drawer.getByRole("button", { name: "Fold the people" }).click();
  await page.locator(DRAWER_PARTS.drawer).waitFor({ state: "detached" });
  frames = await stop();
  expect.soft(drawerBeforeCard(frames, row)).toEqual([]);
  expect.soft(frames.some((f) => (f.seen.place?.box?.h ?? 0) > row + 1)).toBe(true);
});

test("F-people.19 a card waits for its whole profile at its row's height, then grows once and shows", async ({
  page,
}) => {
  await openScene(page, "s=live&profiles=slow");
  const drawer = await openDrawer(page);
  const row = await markMarina(drawer);
  const stop = await trackLive(page, PLACE);
  await drawer
    .getByRole("button", { name: /^Marina's profile/ })
    .first()
    .click();
  // While it waits, a faint light sweeps across the blank row.
  await waiting(drawer);
  expect.soft(await shines(page)).toBeGreaterThan(0);
  await cardSettled(drawer);
  const frames = await stop();
  const card = (await boxOf(drawer.locator(PLACE.place))).height;
  // A row's height until the profile is there (1.2 s), then one growth to the card's, its words last.
  expect.soft(firstGrowth(frames, row)).toBeGreaterThan(SLOW_PROFILE_WAIT);
  expect.soft(turns(frames, "place", "grow")).toEqual([]);
  expect.soft(glided(frames, "place", "height")).toBe(true);
  expect.soft(shownBeforeSettled(frames, row, card)).toEqual([]);
  expect.soft(await shines(page)).toBe(0);
});

test("F-people.20 a card folds into its row: its words go, its shape shrinks in its colour, then the row's words", async ({
  page,
}) => {
  await openScene(page, "s=live");
  const drawer = await openDrawer(page);
  const row = await markMarina(drawer);
  await unfoldMarina(drawer);
  const card = (await boxOf(drawer.locator(PLACE.place))).height;
  const raised = await computed(page, "background-color", "var(--surface-raised)");
  const stop = await trackLive(page, PLACE);
  await drawer.getByRole("button", { name: /^Fold Marina/ }).click();
  await drawer
    .getByRole("button", { name: /^Marina's profile/ })
    .first()
    .waitFor();
  await drawer.locator(PLACE.place).and(page.locator('[data-phase="idle"]')).waitFor();
  const frames = await stop();
  expect.soft(shapeLost(frames, row, raised)).toEqual([]);
  expect.soft(turns(frames, "place", "shrink")).toEqual([]);
  expect.soft(glided(frames, "place", "height")).toBe(true);
  expect.soft(shownBeforeSettled(frames, card, row)).toEqual([]);
});

test("F-people.21 with reduced motion the drawer and a card reach each state at once, and nothing shines", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openScene(page, "s=live&profiles=slow");
  let stop = await trackLive(page, DRAWER_PARTS);
  const drawer = await openDrawer(page);
  let frames = await stop();
  expect.soft(between(frames, "drawer", 0, (await boxOf(drawer)).height)).toBe(0);
  const row = await markMarina(drawer);
  stop = await trackLive(page, PLACE);
  await drawer
    .getByRole("button", { name: /^Marina's profile/ })
    .first()
    .click();
  await waiting(drawer);
  expect.soft(await shines(page)).toBe(0);
  await cardSettled(drawer);
  frames = await stop();
  expect.soft(between(frames, "place", row, (await boxOf(drawer.locator(PLACE.place))).height)).toBe(0);
});

test("F-people.22 a row and the card it opens speak one voice: the card a little bigger, a two-word name whole", async ({
  page,
}, info) => {
  await openScene(page, "s=live&long=1");
  const drawer = peopleDrawer(page);
  await openFrom(headerOf(page).people, drawer);
  const row = drawer.getByRole("button", { name: /^Ana's profile/ });
  const card = drawer.getByRole("article", { name: "Your profile" });
  await observe(page, info, { drawer }, async () => {
    await drawer.getByRole("button", { name: /^Your profile/ }).click();
    await card.waitFor();
    await untilStill(card);
  });
  // The row: a 36 px face, its name at 14 px and what they're doing at 12.5 px.
  expect.soft(await widthOf(row.locator("[data-initial]"))).toBe(ROW_AND_CARD_PX.rowFace);
  expect.soft((await typeOf(row.getByText("Ana", { exact: true }))).size).toBe(ROW_AND_CARD_PX.rowName);
  expect.soft((await typeOf(row.getByText(/^Camera ·/))).size).toBe(ROW_AND_CARD_PX.rowLine);
  // The card: a 52 px face, the name in the body's font, semibold at 17 px, a two-word name whole.
  expect.soft(await widthOf(card.locator("[data-initial]"))).toBe(ROW_AND_CARD_PX.cardFace);
  const name = nameIn(card, "Henrique Brauveres");
  expect.soft(await typeOf(name)).toEqual({ size: ROW_AND_CARD_PX.cardName, family: "IBM Plex Sans", weight: "600" });
  await expectWhole(name);
});
