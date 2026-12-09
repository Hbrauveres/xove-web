import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { headerOf, openFrom, peopleDrawer, switchAdminView } from "../header/header.ts";
import { boxOf } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { colourAt, colourGap, paintOf } from "./banner-paint.ts";
import { spend, untilStill, VOICE_LISTEN_MS } from "../support/timing.ts";
import { recordCueLooks, ringColours } from "../support/cue.ts";
import { voiceOn } from "../support/harness.ts";
import { expectCut, expectTipOnRest, LONG_NAME, nameIn } from "../support/names.ts";
import { ROW_AND_CARD_PX, typeOf, widthOf } from "../support/looks.ts";

/** Someone's popup, opened from their name under the stage (they're on it). */
async function popupOf(page: Page, who: string, name: string) {
  await page.getByRole("heading", { level: 2, name: who, exact: true }).first().getByRole("button").click();
  const popup = page.getByRole("dialog", { name });
  await popup.waitFor();
  await untilStill(popup);
  return popup;
}

/** How many frames the grown layer holds its width before the sampling stops: it has stopped growing. */
const HELD_FRAMES = 10;
/** The longest the sampling waits for the grow (ms): a busy machine may press late. */
const GROW_WAIT_MS = 5000;

/**
 * The width of the open layer every frame, from now until it has grown past the first width and
 * held still for a few frames: the grow from the popup's box, however late the press lands.
 */
const layerWidthsWhileGrowing = (page: Page) =>
  page.evaluate(
    ({ held, wait }) => {
      const widths: number[] = [];
      const end = performance.now() + wait;
      return new Promise<number[]>((done) => {
        const look = () => {
          const layer = [...document.querySelectorAll("dialog[open]")].at(-1);
          widths.push(layer ? Math.round(layer.getBoundingClientRect().width) : 0);
          const last = widths.slice(-held);
          const grown = last.length === held && last.every((w) => w === last[0] && w > (widths[0] ?? 0));
          if (grown || performance.now() > end) done(widths);
          else requestAnimationFrame(look);
        };
        look();
      });
    },
    { held: HELD_FRAMES, wait: GROW_WAIT_MS },
  );

test("F-profile-popup.1 someone's popup shows their profile, its name a way to the full one, no icons", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const people = headerOf(page).people;
  await observe(page, info, { people }, async () => {
    await popupOf(page, "Marina", "Marina's profile");
  });
  const popup = page.getByRole("dialog", { name: "Marina's profile" });
  await expect.soft(popup.getByRole("heading", { level: 2, name: "Marina" })).toBeVisible();
  await expect.soft(popup.getByRole("button", { name: "Open Marina's profile" })).toBeVisible();
  await expect.soft(popup).toContainText("Friday games and too much coffee.");
  await expect.soft(popup.getByRole("list", { name: "Find me on" }).getByRole("listitem")).toHaveCount(2);
  // No icons beside the name: no copy, no link out, no pencil.
  await expect.soft(popup.getByRole("button", { name: "Copy profile code" })).toHaveCount(0);
  // The one link is her Steam account (Discord has none).
  await expect.soft(popup.getByRole("link")).toHaveCount(1);
  await expect.soft(popup.getByRole("link", { name: "Edit your profile" })).toHaveCount(0);
  // The code is never written out in the popup.
  await expect.soft(popup).not.toContainText("P000");
});

test("F-profile-popup.3 the arrow after the name shows the names they had", async ({ page }, info) => {
  await openScene(page, "s=live");
  const popup = await popupOf(page, "Marina", "Marina's profile");
  const arrow = popup.getByRole("button", { name: "Previous names" });
  await observe(page, info, { arrow }, async () => {
    await arrow.click();
  });
  await expect.soft(popup.getByRole("region", { name: "Previous names" })).toContainText("Mari");
  // Not mine: nothing to hide.
  await expect.soft(popup.getByRole("button", { name: /^Remove / })).toHaveCount(0);
});

test("F-profile-popup.5 the name grows the popup into the full profile, over the room", async ({ page }, info) => {
  await openScene(page, "s=live");
  const popup = await popupOf(page, "Marina", "Marina's profile");
  const start = await boxOf(popup);
  const name = popup.getByRole("button", { name: "Open Marina's profile" });
  let widths: number[] = [];
  await observe(page, info, { name }, async () => {
    const seen = layerWidthsWhileGrowing(page);
    await name.click();
    widths = await seen;
  });
  const layer = page.getByRole("dialog", { name: "Marina" });
  await expect.soft(layer.getByRole("heading", { level: 1, name: "Marina" })).toBeVisible();
  await expect.soft(popup).toHaveCount(0);
  const end = await boxOf(layer);
  // It grows from the popup's width to the layer's, through the widths between.
  expect.soft(widths.some((w) => w > start.width + 4 && w < end.width - 4)).toBe(true);
  await expect.soft(page.getByRole("region", { name: "Shared screen" })).toBeAttached();
});

test("F-profile-popup.4 my own card has no pencil; my name opens my profile", async ({ page }, info) => {
  await openScene(page, "s=live");
  const drawer = peopleDrawer(page);
  await openFrom(headerOf(page).people, drawer);
  const popup = drawer.getByRole("article", { name: "Your profile" });
  await observe(page, info, { drawer }, async () => {
    await drawer.getByRole("button", { name: /^Your profile/ }).click();
    await popup.waitFor();
    await untilStill(popup);
  });
  await expect.soft(popup.getByRole("link", { name: "Edit your profile" })).toHaveCount(0);
  await expect.soft(popup.getByRole("button", { name: "Copy profile code" })).toHaveCount(0);
  await popup.getByRole("button", { name: "Open your profile" }).click();
  await expect
    .soft(page.getByRole("dialog", { name: "Henrique Brauveres" }).getByRole("button", { name: "Edit your name" }))
    .toBeAttached();
});

test("F-profile-popup.6 the popup's banner is drawn from the colours saved, else from their code", async ({
  page,
}, info) => {
  await openScene(page, "s=live&banners=1");
  const people = headerOf(page).people;
  await observe(page, info, { people }, async () => {
    await popupOf(page, "Marina", "Marina's profile");
  });
  const banner = (name: string) => page.getByRole("dialog", { name }).locator("[data-banner]");
  // Her saved Bars, drawn as the blend: each colour at its own dot.
  const hers = banner("Marina's profile");
  expect.soft(await paintOf(hers)).toContain("data:image/bmp");
  expect.soft(colourGap(await colourAt(hers, 15, 20), [0x2f, 0xc1, 0xc9])).toBeLessThan(12);
  expect.soft(colourGap(await colourAt(hers, 85, 80), [0xc2, 0x3d, 0x78])).toBeLessThan(12);
  await page.keyboard.press("Escape");
  // Ana's from her camera's preview, under the stage.
  await page
    .getByRole("button", { name: /^Ana's profile/ })
    .first()
    .click();
  await page.getByRole("dialog", { name: "Ana's profile" }).waitFor();
  // Ana never chose one: the dice's colours, from her code, drawn as the same blend.
  expect.soft(await paintOf(banner("Ana's profile"))).toContain("data:image/bmp");
});

test("F-profile-popup.7 an admin sees the name Marina hid only with the Admin view on, marked hidden", async ({
  page,
}, info) => {
  await openScene(page, "s=live&admin=1");
  let popup = await popupOf(page, "Marina", "Marina's profile");
  await popup.getByRole("button", { name: "Previous names" }).click();
  const names = () =>
    page.getByRole("dialog", { name: "Marina's profile" }).getByRole("region", { name: "Previous names" });
  await expect.soft(names()).toContainText("Mari");
  // Off, as members see it: the hidden name isn't there.
  await expect.soft(names()).not.toContainText("Marinha");

  // The scene again, its popup closed, and the Admin view switched on from my menu.
  await openScene(page, "s=live&admin=1");
  await switchAdminView(page);
  popup = await popupOf(page, "Marina", "Marina's profile");
  const arrow = popup.getByRole("button", { name: "Previous names" });
  await observe(page, info, { arrow }, async () => {
    await arrow.click();
  });
  const hidden = names().getByRole("listitem").filter({ hasText: "Marinha" });
  await expect.soft(hidden).toBeVisible();
  await expect.soft(hidden).toContainText("hidden");
  // Nothing clips it: the browser finds the row itself at its middle, even past the popup's foot.
  const reached = await hidden.evaluate((row) => {
    const r = row.getBoundingClientRect();
    return row.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
  expect.soft(reached).toBe(true);
});

test("F-profile-popup.8 a long name in the popup is cut, whole in its tooltip", async ({ page }, info) => {
  await openScene(page, "s=live&long=1");
  const popup = await popupOf(page, LONG_NAME, `${LONG_NAME}'s profile`);
  const name = popup.getByRole("button", { name: `Open ${LONG_NAME}'s profile` });
  await observe(page, info, { popup }, () => expectTipOnRest(page, name));
  await expectCut(nameIn(popup, LONG_NAME));
  // The arrow to her previous names right after it, inside the card.
  const arrow = await boxOf(popup.getByRole("button", { name: "Previous names" }));
  const card = await boxOf(popup);
  expect.soft(arrow.x + arrow.width).toBeLessThanOrEqual(card.x + card.width);
});

test("F-profile-popup.9 a live person's photo in the popup wears the red ring, never the green", async ({
  page,
}, info) => {
  // Marina on the stage, talking and heard: the popup still shows only that she's live.
  await openScene(page, "s=live&panel=1");
  await voiceOn(page, 2);
  const popup = await popupOf(page, "Marina", "Marina's profile");
  const face = popup.locator("[data-ring]");
  await expect.soft(face.locator("img")).toBeVisible();
  const ringColour = await ringColours(page);
  const stop = await recordCueLooks(page, { face }, "");
  await observe(page, info, { popup }, () => spend(page, VOICE_LISTEN_MS));
  expect.soft(new Set((await stop()).map((f) => ringColour(f.looks.face!)))).toEqual(new Set(["red"]));
});

test("F-profile-popup.10 the card from the stage's face is the drawer's card: the same face and name", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const popup = await popupOf(page, "Marina", "Marina's profile");
  await observe(page, info, { popup }, () => page.mouse.move(1, 1));
  expect.soft(await widthOf(popup.locator("[data-ring] img"))).toBe(ROW_AND_CARD_PX.cardFace);
  expect.soft(await typeOf(nameIn(popup, "Marina"))).toEqual({
    size: ROW_AND_CARD_PX.cardName,
    family: "IBM Plex Sans",
    weight: "600",
  });
});
