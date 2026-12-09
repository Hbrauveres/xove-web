import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { boxOf } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { zoomTo } from "../support/zoom.ts";
import { computed } from "../support/looks.ts";
import { observe } from "../support/observe.ts";
import { HOVER_REST_MS, spend } from "../support/timing.ts";
import { stageOf } from "../support/stage.ts";
import { MY_CODE } from "../../src/testing/factories/person-code.factory.ts";
import { writtenCode } from "../../src/shared/utils/code-format.util.ts";
import { headerOf, openMine } from "../header/header.ts";
import { choosePhoto, dragPhoto } from "./profile-images.ts";
import { expectHintThroughAnEdit } from "./editor-hint.ts";
import { expectWhole, LONG_NAME, tipOf } from "../support/names.ts";
import { startTracking } from "../support/track.ts";
import { findMeOn, moveButton, rowsOf, shownOrder, startOrdering } from "./account-order.ts";

const nameBox = (page: Page) => page.getByRole("textbox", { name: "Name" });
const heading = (page: Page, name = "Henrique Brauveres") => page.getByRole("heading", { level: 1, name });
/** My picture, chosen through its round button and its editor, and saved. */
async function choosePicture(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await choosePhoto(page, popup, "picture");
  await popup.getByRole("button", { name: "Save" }).click();
  await expect(popup).toHaveCount(0);
}
/** My picture's photo on the page (the banner's is the other image). */
const pictureOf = (page: Page) => page.getByRole("article").locator("img:not([data-banner] img)").first();
const zoomOf = (popup: Locator) => popup.getByRole("slider", { name: "Zoom" });

test("F-profile-page.1 my page shows my profile as others see it; a pencil only when a piece is pointed at", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&router=browser");
  const name = heading(page);
  const pen = page.getByRole("button", { name: "Edit your name" });
  await expect.soft(pen).toHaveCSS("opacity", "0");
  await observe(page, info, { name, pen }, async () => {
    // The pencil's target covers the name: pointing at the name is pointing at it.
    await name.hover({ force: true });
  });
  await expect.soft(pen).toHaveCSS("opacity", "1");
  await expect.soft(page.getByRole("article", { name: "Your profile" })).toBeVisible();
  // /profile opened my own code's address.
  expect.soft(new URL(page.url()).pathname).toBe(`/u/${MY_CODE}`);
  await expect.soft(page.getByRole("region", { name: "Profile code" })).toBeVisible();
  await expect.soft(page.getByText(/^Joined [A-Z][a-z]{2} \d{4}$/)).toBeVisible();
  // Alone, under the room's header: no bar of its own.
  await expect.soft(page.getByRole("link", { name: "Enter room" })).toHaveAttribute("href", "/room");
  await expect.soft(page.getByRole("button", { name: "Edit profile" })).toHaveCount(0);
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
});

test("F-profile-page.2 About is written in place; its ✓ keeps it alone, the name untouched", async ({ page }, info) => {
  await openScene(page, "page=profile");
  const add = page.getByRole("button", { name: "Add a line" });
  await observe(page, info, { add }, async () => {
    await add.click();
    await page.getByRole("textbox", { name: "About you" }).fill("Building Xovê.");
    await page.getByRole("button", { name: "Save About" }).click();
  });
  await expect.soft(page.getByText("Building Xovê.", { exact: true })).toBeVisible();
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
  await expect.soft(heading(page)).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Previous names" })).toHaveCount(0);
});

test("F-profile-page.3 a click elsewhere keeps the name being typed; Esc drops it", async ({ page }, info) => {
  await openScene(page, "page=profile");
  await page.getByRole("button", { name: "Edit your name" }).click();
  const name = nameBox(page);
  await observe(page, info, { name }, async () => {
    await name.fill("Someone else");
    await page.getByRole("region", { name: "Profile code" }).click();
  });
  await expect.soft(name).toHaveValue("Someone else");
  await name.press("Escape");
  await expect.soft(heading(page)).toBeVisible();
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
});

test("F-profile-page.4 past the third change in 30 minutes, the name says when the next is allowed", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&renames=0");
  await page.getByRole("button", { name: "Edit your name" }).click();
  const name = nameBox(page);
  await observe(page, info, { name }, async () => {
    await name.fill("Veres");
  });
  await expect.soft(name).toHaveAttribute("aria-invalid", "true");
  await expect.soft(page.getByText(/^You've changed your name 3 times in 30 minutes\. Next change at /)).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Save your name" })).toBeDisabled();
});

test("F-profile-page.5 an account is added from its box, changed with its pencil and removed after asking", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const add = page.getByRole("button", { name: "Add an account" });
  await observe(page, info, { add }, async () => {
    await add.click();
    const dialog = page.getByRole("dialog", { name: "Add an account" });
    await dialog.getByText("Bluesky", { exact: true }).click();
    await dialog.getByRole("textbox", { name: "Your name on Bluesky" }).fill("veres.bsky.social");
    await dialog.getByRole("button", { name: "Add" }).click();
  });
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await expect.soft(page.getByText("veres.bsky.social", { exact: true })).toBeVisible();
  await page.getByText("veres.bsky.social", { exact: true }).hover();
  await page.getByRole("button", { name: "Change Bluesky" }).click();
  const dialog = page.getByRole("dialog", { name: "Your Bluesky" });
  await dialog.getByRole("textbox", { name: "Your name on Bluesky" }).fill("henrique.bsky.social");
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect.soft(page.getByText("henrique.bsky.social", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Remove Bluesky" }).click();
  const asking = page.getByRole("dialog", { name: "Remove Bluesky?" });
  await asking.getByRole("button", { name: "Keep" }).click();
  await expect.soft(page.getByText("henrique.bsky.social", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Remove Bluesky" }).click();
  await asking.getByRole("button", { name: "Remove" }).click();
  await expect.soft(page.getByText("henrique.bsky.social", { exact: true })).toHaveCount(0);
  await expect.soft(page.getByRole("button", { name: "Add an account" })).toBeVisible();
});

test("F-profile-page.6 the picture's button opens its editor, where a new one is chosen, placed and kept", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const button = page.getByRole("button", { name: "Change your picture" });
  await observe(page, info, { button }, async () => {
    await page.getByRole("article").locator("[data-initial]").first().hover();
    await expect(button).toHaveCSS("opacity", "1");
    await choosePicture(page);
  });
  await expect.soft(pictureOf(page)).toBeVisible();
  // It opens on it now: the photo where it was kept, Remove, and in Recent, ringed.
  await button.click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await expect.soft(popup.getByLabel("Your picture: drag to move")).toBeVisible();
  await expect.soft(popup.getByRole("button", { name: "Remove your picture" })).toBeVisible();
  await expect.soft(popup.getByRole("button", { name: "Use this picture" })).toHaveAttribute("aria-pressed", "true");
  await expect.soft(popup.getByRole("button", { name: "Save" })).toBeDisabled();
});

test("F-profile-page.7 someone's page shows their profile, with no way to change it", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002");
  const name = heading(page, "Marina");
  await observe(page, info, { name }, async () => {
    await name.hover({ force: true });
  });
  await expect.soft(page.getByRole("article", { name: "Marina's profile" })).toBeVisible();
  await expect.soft(page.getByText("Friday games and too much coffee.", { exact: true })).toBeVisible();
  await expect.soft(page.getByRole("list", { name: "Find me on" })).toContainText("marina.c");
  await expect.soft(page.getByRole("button", { name: "Copy profile code" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: /^Edit |^Change |^Remove |^Move / })).toHaveCount(0);
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
  // Her photo takes no more room than its size, as an initial: the name beside it sits where it would.
  const photo = page.getByRole("article", { name: "Marina's profile" }).locator('img[referrerpolicy="no-referrer"]');
  const [own, held] = await photo
    .first()
    .evaluate((el) => [el.getBoundingClientRect().height, el.parentElement?.getBoundingClientRect().height ?? 0]);
  expect.soft(held).toBeCloseTo(own ?? 0, 0);
});

test("F-profile-page.8 a code that finds no one says so; a code in any case finds them", async ({ page }, info) => {
  await openScene(page, "page=person&code=ZZZZZZZZ");
  const heading = page.getByRole("heading", { level: 1, name: "No one has this code" });
  await observe(page, info, { heading }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(heading).toBeVisible();
  await expect.soft(page.getByRole("link", { name: "Enter room" })).toHaveCount(1);
  await openScene(page, "page=person&code=p000-0002");
  await expect.soft(page.getByRole("heading", { level: 1, name: "Marina" })).toBeVisible();
});

test("F-profile-page.9 someone not let in is sent to ask for access", async ({ page }, info) => {
  await openScene(page, "page=profile&as=none");
  const heading = page.getByRole("heading", { level: 1, name: "You need access" });
  await observe(page, info, { heading }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(heading).toBeVisible();
  await expect.soft(page.getByRole("article")).toHaveCount(0);
});

/** Whether the picture is what shows where it overlaps the banner (a little inside its top edge). */
async function pictureInFront(page: Page): Promise<boolean> {
  return page.getByRole("article").evaluate((article: Element) => {
    // The picture: the round one (as wide as tall), not the banner's image.
    const el = [...article.querySelectorAll("img, [data-initial]")].find((e) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && Math.abs(b.width - b.height) < 1;
    });
    if (!el) return false;
    const box = el.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 6);
    return top !== null && (el === top || el.contains(top));
  });
}

test("F-profile-page.10 the picture is drawn in front of the banner, its initial or a photo, mine or someone's", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  await observe(page, info, { article: page.getByRole("article") }, async () => {
    await page.mouse.move(1, 1);
  });
  expect.soft(await pictureInFront(page)).toBe(true);
  await choosePicture(page);
  expect.soft(await pictureInFront(page)).toBe(true);
  // Someone's page, the same way.
  await openScene(page, "page=person&code=P0000002");
  expect.soft(await pictureInFront(page)).toBe(true);
});

test("F-profile-page.11 my empty sections are boxes to fill; someone's empty page shows none", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const accounts = page.getByRole("region", { name: "Find me on" });
  await observe(page, info, { accounts }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(accounts).toContainText("Where friends can find you");
  await expect.soft(page.getByRole("button", { name: "Add an account" })).toBeVisible();
  await expect.soft(page.getByText("A line about you, for friends who find you.")).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Add a line" })).toBeVisible();
  await openScene(page, "page=person&code=P0000003");
  await expect.soft(heading(page, "Rafa")).toBeVisible();
  await expect.soft(page.getByRole("button", { name: /^Add / })).toHaveCount(0);
  await expect.soft(page.getByText("Find me on")).toHaveCount(0);
});

test("F-profile-page.12 removing an image asks in front of its editor, which then stays open, empty", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  await choosePicture(page);
  const popup = page.getByRole("dialog", { name: "Your picture" });
  const question = page.getByRole("dialog", { name: "Remove your picture?" });
  await page.getByRole("button", { name: "Change your picture" }).click();
  await observe(page, info, { popup }, async () => {
    await popup.getByRole("button", { name: "Remove your picture" }).click();
  });
  await expect.soft(question).toBeVisible();
  await question.getByRole("button", { name: "Keep" }).click();
  await expect.soft(question).toHaveCount(0);
  await expect.soft(popup.getByLabel("Your picture: drag to move")).toBeVisible();
  await popup.getByRole("button", { name: "Remove your picture" }).click();
  await question.getByRole("button", { name: "Remove", exact: true }).click();
  // Removed at once: the editor stays, my initial in it to choose another, the old one in Recent.
  await expect.soft(popup.getByRole("button", { name: "Choose a picture" })).toBeVisible();
  await expect.soft(popup.getByRole("button", { name: "Use this picture" })).toHaveCount(1);
  await expect.soft(popup.getByRole("button", { name: "Remove your picture" })).toHaveCount(0);
  await popup.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(page.getByRole("article").locator("[data-initial]").first()).toBeVisible();
  // The banner: none at first, so no Remove; one chosen and saved; then removed the same way.
  await page.getByRole("button", { name: "Change your banner" }).click();
  const banner = page.getByRole("dialog", { name: "Your banner" });
  await banner.getByRole("tab", { name: "Image" }).click();
  await expect.soft(banner.getByRole("button", { name: "Remove your banner" })).toHaveCount(0);
  await choosePhoto(page, banner, "banner");
  await banner.getByRole("button", { name: "Save" }).click();
  await expect.soft(banner).toHaveCount(0);
  await page.getByRole("button", { name: "Change your banner" }).click();
  await expect.soft(banner.getByRole("tab", { name: "Image" })).toHaveAttribute("aria-selected", "true");
  await banner.getByRole("button", { name: "Remove your banner" }).click();
  await page
    .getByRole("dialog", { name: "Remove your banner?" })
    .getByRole("button", { name: "Remove", exact: true })
    .click();
  await expect.soft(banner.getByText("No image yet")).toBeVisible();
  await expect.soft(banner.getByRole("button", { name: "Save" })).toBeDisabled();
  await expect.soft(pageBannerImage(page)).toHaveCount(0);
});

const pageBannerImage = (page: Page) => page.getByRole("article").locator("[data-banner] img");

/** The room, then my profile opened over it from my menu: its layer. */
async function openMyProfileOverRoom(page: Page): Promise<Locator> {
  await openScene(page, "s=live");
  await openMine(page);
  await page.getByRole("button", { name: "Your profile" }).click();
  const layer = page.getByRole("dialog", { name: "Henrique Brauveres" });
  await layer.waitFor();
  return layer;
}

test("F-profile-page.13 over the room, Esc closes only the window on my profile, one step at a time", async ({
  page,
}, info) => {
  const layer = await openMyProfileOverRoom(page);
  await choosePicture(page);
  // The picture's editor: Esc with a new photo in it closes it, nothing kept.
  const popup = page.getByRole("dialog", { name: "Your picture" });
  const kept = await pictureOf(page).getAttribute("src");
  await page.getByRole("button", { name: "Change your picture" }).click();
  await choosePhoto(page, popup, "picture");
  await observe(page, info, { popup }, async () => {
    await page.keyboard.press("Escape");
  });
  await expect.soft(popup).toHaveCount(0);
  await expect.soft(layer).toBeVisible();
  expect.soft(await pictureOf(page).getAttribute("src")).toBe(kept);
  // Esc at "Remove your picture?" is Keep; Esc then closes the editor only.
  await page.getByRole("button", { name: "Change your picture" }).click();
  await popup.getByRole("button", { name: "Remove your picture" }).click();
  const question = page.getByRole("dialog", { name: "Remove your picture?" });
  await question.waitFor();
  await page.keyboard.press("Escape");
  await expect.soft(question).toHaveCount(0);
  await expect.soft(popup.getByRole("button", { name: "Remove your picture" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect.soft(popup).toHaveCount(0);
  await expect.soft(layer).toBeVisible();
  // The banner editor: Esc in its colour picker closes the picker only, then the editor.
  await page.getByRole("button", { name: "Change your banner" }).click();
  const banner = page.getByRole("dialog", { name: "Your banner" });
  await banner.getByRole("button", { name: "Colour 1", exact: true }).click();
  const picker = banner.getByRole("dialog", { name: "Colour 1" });
  await picker.waitFor();
  await page.keyboard.press("Escape");
  await expect.soft(picker).toHaveCount(0);
  await expect.soft(banner).toBeVisible();
  await expect.soft(banner.getByRole("button", { name: "Colour 1", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect.soft(banner).toHaveCount(0);
  await expect.soft(layer).toBeVisible();
  // The account dialog: closed, nothing added.
  await page.getByRole("button", { name: "Add an account" }).click();
  const adding = page.getByRole("dialog", { name: "Add an account" });
  await adding.getByText("Bluesky", { exact: true }).click();
  await page.keyboard.press("Escape");
  await expect.soft(adding).toHaveCount(0);
  await expect.soft(layer.getByRole("button", { name: "Add an account" })).toBeVisible();
  // "Remove Bluesky?": Esc is Keep.
  await page.getByRole("button", { name: "Add an account" }).click();
  await adding.getByText("Bluesky", { exact: true }).click();
  await adding.getByRole("textbox", { name: "Your name on Bluesky" }).fill("veres.bsky.social");
  await adding.getByRole("button", { name: "Add" }).click();
  await page.getByText("veres.bsky.social", { exact: true }).hover();
  // Its pencil's dialog: a new name, then Esc: the old name stays.
  await page.getByRole("button", { name: "Change Bluesky" }).click();
  const changing = page.getByRole("dialog", { name: "Your Bluesky" });
  await changing.getByRole("textbox", { name: "Your name on Bluesky" }).fill("henrique.bsky.social");
  await page.keyboard.press("Escape");
  await expect.soft(changing).toHaveCount(0);
  await expect.soft(page.getByText("veres.bsky.social", { exact: true })).toBeVisible();
  await expect.soft(layer).toBeVisible();
  await page.getByText("veres.bsky.social", { exact: true }).hover();
  await page.getByRole("button", { name: "Remove Bluesky" }).click();
  const asking = page.getByRole("dialog", { name: "Remove Bluesky?" });
  await asking.waitFor();
  await page.keyboard.press("Escape");
  await expect.soft(asking).toHaveCount(0);
  await expect.soft(page.getByText("veres.bsky.social", { exact: true })).toBeVisible();
  await expect.soft(layer).toBeVisible();
  // A last Esc closes my profile: the room again.
  await page.keyboard.press("Escape");
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await expect.soft(stageOf(page)).toBeVisible();
});

/** The previous names panel's height every frame, from now until it has changed and held for 10 frames. */
const panelHeightsWhileChanging = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number[]>((done) => {
        const heights: number[] = [];
        const end = performance.now() + 5000;
        const look = () => {
          const panel = document.querySelector('section[aria-label="Previous names"]');
          heights.push(panel ? Math.round(panel.getBoundingClientRect().height * 10) / 10 : 0);
          const last = heights.slice(-10);
          const held = last.length === 10 && last.every((h) => h === last[0]) && last[0] !== heights[0];
          if (held || performance.now() > end) done(heights);
          else requestAnimationFrame(look);
        };
        look();
      }),
  );

test("F-profile-page.14 Remove all asks in place, the panel growing; Cancel keeps them; Remove all removes them", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&router=browser&mynames=1");
  await page.getByRole("button", { name: "Previous names" }).click();
  const names = page.getByRole("region", { name: "Previous names" });
  await expect.soft(names.getByRole("listitem")).toHaveCount(2);
  const question = names.getByRole("group", { name: "Remove all your previous names?" });
  await expect.soft(question).toHaveCount(0);
  const before = await boxOf(names);

  const growing = panelHeightsWhileChanging(page);
  await observe(page, info, { names }, async () => {
    await names.getByRole("button", { name: "Remove all" }).click();
    await expect(question).toBeVisible();
  });
  const heights = await growing;
  // It grows over several frames, never back, to its new height: no jump.
  const steps = heights.filter((h, i) => i > 0 && h !== heights[i - 1]);
  expect.soft(steps.length).toBeGreaterThan(2);
  expect.soft(heights.every((h, i) => i === 0 || h >= (heights[i - 1] ?? 0) - 0.5)).toBe(true);
  expect.soft(heights.at(-1) ?? 0).toBeGreaterThan(before.height);
  await expect.soft(question).toContainText("They're gone for good, for everyone.");
  await expect.soft(question.getByRole("button", { name: "Cancel" })).toBeFocused();
  // Side by side: Remove all, then Cancel, on one line.
  const red = await boxOf(question.getByRole("button", { name: "Remove all" }));
  const cancel = await boxOf(question.getByRole("button", { name: "Cancel" }));
  expect.soft(Math.abs(red.y - cancel.y)).toBeLessThan(1);
  expect.soft(red.x).toBeLessThan(cancel.x);
  // Half the width each.
  expect.soft(Math.abs(red.width - cancel.width)).toBeLessThan(1.5);

  await question.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(question).toHaveCount(0);
  await expect.soft(names.getByRole("listitem")).toHaveCount(2);

  await names.getByRole("button", { name: "Remove all" }).click();
  await question.getByRole("button", { name: "Remove all" }).click();
  await expect.soft(page.getByRole("button", { name: "Previous names" })).toHaveCount(0);
});

test("F-profile-page.15 a kept picture opens where it was, and moving or zooming it saves only a new crop", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  const kept = await pictureOf(page).getAttribute("src");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await popup.getByLabel("Your picture: drag to move").waitFor();
  const save = popup.getByRole("button", { name: "Save" });
  await expect.soft(save).toBeDisabled();
  await observe(page, info, { popup }, async () => {
    await dragPhoto(page, popup, "picture", 40, 10);
    await page.mouse.wheel(0, -200);
  });
  await expect.soft(save).toBeEnabled();
  const zoom = Number(await zoomOf(popup).inputValue());
  expect.soft(zoom).toBeGreaterThan(1);
  await save.click();
  await expect.soft(popup).toHaveCount(0);
  // The same photo, cut anew: the fake's address names the original and where it was cut.
  const now = await pictureOf(page).getAttribute("src");
  expect.soft(now).not.toBe(kept);
  expect.soft(now).toMatch(/#\d+,\d+,\d+$/);
  await page.getByRole("button", { name: "Change your picture" }).click();
  await popup.getByLabel("Your picture: drag to move").waitFor();
  expect.soft(Number(await zoomOf(popup).inputValue())).toBeCloseTo(zoom, 1);
});

test("F-profile-page.16 Recent offers the pictures used before: one is picked, another forgotten", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  const recent = popup.getByRole("region", { name: "Recent" });
  const uses = recent.getByRole("button", { name: "Use this picture" });
  await expect.soft(uses).toHaveCount(3);
  await expect.soft(uses.first()).toHaveAttribute("aria-pressed", "true");
  // The one in use can't be forgotten; the others can.
  const forget = recent.getByRole("button", { name: "Forget this picture", includeHidden: true });
  await expect.soft(forget).toHaveCount(2);
  await observe(page, info, { recent }, async () => {
    await uses.nth(1).click();
  });
  await expect.soft(uses.nth(1)).toHaveAttribute("aria-pressed", "true");
  // Its × shows once the copy is pointed at.
  await uses.last().hover();
  await recent.getByRole("button", { name: "Forget this picture" }).click();
  await expect.soft(uses).toHaveCount(2);
  await popup.getByRole("button", { name: "Save" }).click();
  await expect.soft(popup).toHaveCount(0);
  // The picked photo (its sky ends in #7fd1c7), cut anew.
  await expect.soft(pictureOf(page)).toHaveAttribute("src", /7fd1c7/);
  expect.soft(await pictureOf(page).getAttribute("src")).toMatch(/#\d+,\d+,\d+$/);
  // Reopened: the forgotten one stays gone, the picked one is in use.
  await page.getByRole("button", { name: "Change your picture" }).click();
  await expect.soft(uses).toHaveCount(2);
  await expect.soft(uses.first()).toHaveAttribute("aria-pressed", "true");
});

test("F-profile-page.17 a picture saved before the originals were kept opens at 100%, and zooms in only", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=old");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await popup.getByLabel("Your picture: drag to move").waitFor();
  await expect.soft(zoomOf(popup)).toHaveValue("1");
  await observe(page, info, { popup }, async () => {
    await popup.getByLabel("Your picture: drag to move").hover();
    await page.mouse.wheel(0, 300);
  });
  await expect.soft(zoomOf(popup)).toHaveValue("1");
  await popup.getByRole("button", { name: "Zoom in" }).click();
  expect.soft(Number(await zoomOf(popup).inputValue())).toBeGreaterThan(1);
  await dragPhoto(page, popup, "picture", 30, 0);
  await expect.soft(popup.getByRole("button", { name: "Save" })).toBeEnabled();
});

test("F-profile-page.18 the profile page shows a long name in full", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002&long=1");
  const name = heading(page, LONG_NAME);
  await observe(page, info, { name }, async () => {
    await name.hover();
    await spend(page, HOVER_REST_MS);
  });
  await expect.soft(name).toBeVisible();
  await expectWhole(name);
  await expect.soft(tipOf(page)).toHaveCount(0);
});

test("F-profile-page.19 with no photo, the picture editor's initial sits centred in its ring", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  const frame = popup.locator("[data-stage='picture']");
  const initial = frame.locator("[data-initial]");
  await observe(page, info, { frame }, async () => {
    await initial.waitFor();
  });
  const [outer, inner] = await Promise.all([boxOf(frame), boxOf(initial)]);
  const edge = await frame.evaluate((el) => parseFloat(getComputedStyle(el).borderTopWidth));
  // The initial fills the inside of the dark edge exactly: the same middle, the edge even all round.
  expect.soft(Math.abs(inner.x + inner.width / 2 - (outer.x + outer.width / 2))).toBeLessThanOrEqual(1);
  expect.soft(Math.abs(inner.y + inner.height / 2 - (outer.y + outer.height / 2))).toBeLessThanOrEqual(1);
  expect.soft(Math.abs(inner.width - (outer.width - 2 * edge))).toBeLessThanOrEqual(1);
});

test("F-profile-page.20 Click and drag to adjust stays through dragging, holding and zooming; with no photo there's none", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  const photo = popup.getByLabel("Your picture: drag to move");
  await photo.waitFor();
  await observe(page, info, { popup }, async () => {
    await expectHintThroughAnEdit(page, popup, photo);
  });
  // Removed, the editor stays open on the initial: nothing to drag, no hint.
  await popup.getByRole("button", { name: "Remove your picture" }).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect.soft(popup.locator("[data-initial]")).toBeVisible();
  await expect.soft(popup.getByText("Click and drag to adjust", { exact: true })).toHaveCount(0);
});

/** The change-banner button's box, shown as when the banner is pointed at. */
async function bannerButtonBox(scope: Page | Locator) {
  const button = scope.getByRole("button", { name: "Change your banner" });
  // Pointing at its spot points at the banner's top, which shows it.
  await button.hover();
  await expect(button).toHaveCSS("opacity", "1");
  return boxOf(button);
}

test("F-profile-page.21 the change-banner button keeps clear of the bar and lines up with the page's content", async ({
  page,
}, info) => {
  // Over the room: under the layer's floating bar.
  const layer = await openMyProfileOverRoom(page);
  await layer.getByRole("button", { name: "Change your banner" }).waitFor({ state: "attached" });
  const bar = layer.getByRole("button", { name: "Back" }).locator("..");
  let button = await bannerButtonBox(layer);
  await observe(page, info, { layer }, async () => {
    await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
  });
  const [barBox, comments] = await Promise.all([boxOf(bar), boxOf(layer.getByRole("region", { name: "Comments" }))]);
  expect.soft(button.y - (barBox.y + barBox.height)).toBeGreaterThanOrEqual(16);
  expect.soft(Math.abs(button.x + button.width - (comments.x + comments.width))).toBeLessThanOrEqual(1);

  // Opened alone: under the room's header, floating over the banner.
  await openScene(page, "page=profile");
  button = await bannerButtonBox(page);
  const [header, alone] = await Promise.all([
    boxOf(headerOf(page).bar),
    boxOf(page.getByRole("region", { name: "Comments" })),
  ]);
  expect.soft(button.y - (header.y + header.height)).toBeGreaterThanOrEqual(16);
  expect.soft(Math.abs(button.x + button.width - (alone.x + alone.width))).toBeLessThanOrEqual(1);
});

test("F-profile-page.22 the code sits in a striped box of its own, the copy button inside at its right end, on every profile", async ({
  page,
}, info) => {
  const pages = [
    { scene: "page=profile", note: "Friends find you by it.", code: writtenCode(MY_CODE), copied: "Copied your code" },
    {
      scene: "page=person&code=P0000002",
      note: "Friends find them by it.",
      code: "P000-0002",
      copied: "Copied Marina's code",
    },
  ];
  // A click may write to the clipboard in a real browser; headless Chrome waits for the permission.
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const { scene, note, code, copied } of pages) {
    await openScene(page, scene);
    const card = page.getByRole("region", { name: "Profile code" });
    const box = card.getByText(code, { exact: true }).locator("..");
    await observe(page, info, { card, box }, () => page.mouse.move(1, 1));
    await expect.soft(card).toContainText(note);
    // The box spans the card's content, below its note, in stripes.
    const look = await box.evaluate((el) => {
      const cardEl = el.closest("section") as HTMLElement;
      const pad = getComputedStyle(cardEl);
      const inner = cardEl.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      return { width: el.getBoundingClientRect().width, inner, background: getComputedStyle(el).background };
    });
    expect.soft(look.width).toBeCloseTo(look.inner, 0);
    // The code's own quiet stripes on their darker slot, not an empty slot's.
    expect.soft(look.background).toBe(await computed(page, "background", "var(--code-stripes)"));
    expect.soft((await boxOf(box)).y).toBeGreaterThan((await boxOf(card.getByText(note))).y);
    // The code a bit larger than body mono; the button inside the box, at its right end.
    const size = await card.getByText(code).evaluate((el) => getComputedStyle(el).fontSize);
    expect.soft(size).toBe(await computed(page, "font-size", "var(--code-box-text)"));
    const button = box.getByRole("button", { name: "Copy profile code" });
    const [b, c] = [await boxOf(box), await boxOf(button)];
    expect.soft(c.x + c.width).toBeLessThanOrEqual(b.x + b.width);
    expect.soft(b.x + b.width - (c.x + c.width)).toBeLessThan(16);
    await button.click();
    await expect.soft(page.getByText(`${copied} ${code}`)).toBeVisible();
  }
});

test("F-profile-page.23 zoomed to 200% and 250%, the columns stack, nothing cut", async ({ page }, info) => {
  for (const percent of [200, 250]) {
    await zoomTo(page, percent);
    await openScene(page, "page=person&code=P0000002&comments=1");
    const comments = page.getByRole("region", { name: "Comments" });
    const findMe = page.getByRole("region", { name: "Find me on" });
    await observe(page, info, { comments, findMe }, () => page.mouse.move(1, 1));
    // Comments under the side column, each the full width.
    const code = await boxOf(page.getByRole("region", { name: "Profile code" }));
    const [f, c] = [await boxOf(findMe), await boxOf(comments)];
    expect.soft(c.y).toBeGreaterThan(code.y + code.height);
    expect.soft(c.width).toBeCloseTo(f.width, 0);
    // Every button and heading inside its card.
    for (const name of ["Find me on", "Profile code", "Comments"]) {
      const region = page.getByRole("region", { name });
      const r = await boxOf(region);
      for (const part of await region.getByRole("button").or(region.getByRole("heading")).all()) {
        const p = await part.boundingBox();
        if (!p) continue;
        expect.soft(p.x + p.width, `${percent}%: ${name}`).toBeLessThanOrEqual(r.x + r.width + 0.5);
        expect.soft(p.x, `${percent}%: ${name}`).toBeGreaterThanOrEqual(r.x - 0.5);
      }
    }
  }
});

test("F-profile-page.24 at rest Find me on shows only the accounts; Reorder turns on order mode, which Done, Esc or a press outside ends", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&myaccounts=1");
  const card = findMeOn(page);
  await observe(page, info, { card }, () => page.mouse.move(1, 1));
  // At rest: no grip, each row starting at its tile, the note without "Drag".
  await expect.soft(card.getByRole("button", { name: /^Move / })).toHaveCount(0);
  await expect.soft(card).toContainText("Where to reach you outside Xovê.");
  await expect.soft(card).not.toContainText("Drag");
  const row = await boxOf(rowsOf(page).first());
  const tile = await boxOf(rowsOf(page).first().locator("> *").first());
  expect.soft(tile.x - row.x).toBeLessThan(16);
  const ends = [
    () => card.getByRole("button", { name: "Done" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(5, 300),
  ];
  for (const end of ends) {
    await startOrdering(page);
    // Order mode: each row one button, its grip at the right end; no change, remove or Add.
    await expect.soft(card).toContainText("Drag to order, or use the arrow keys.");
    const move = await boxOf(moveButton(page, "Discord"));
    const grip = await boxOf(moveButton(page, "Discord").locator("svg").last());
    expect.soft(move.x + move.width - (grip.x + grip.width)).toBeLessThan(20);
    for (const name of ["Change Discord", "Remove Discord", "Add an account"])
      await expect.soft(card.getByRole("button", { name })).toHaveCount(0);
    await end();
    await expect.soft(card.getByRole("button", { name: "Reorder" })).toBeVisible();
    await expect.soft(card.getByRole("button", { name: /^Move / })).toHaveCount(0);
  }
  // Over the room, Esc ends the order mode alone: my profile stays open.
  await openScene(page, "s=live&myaccounts=1");
  await openMine(page);
  await page.getByRole("button", { name: "Your profile", exact: true }).click();
  const layer = page.getByRole("dialog", { name: "Henrique Brauveres" });
  await layer.waitFor();
  await startOrdering(page);
  await page.keyboard.press("Escape");
  await expect.soft(card.getByRole("button", { name: "Reorder" })).toBeVisible();
  await expect.soft(layer).toBeVisible();
});

test("F-profile-page.25 in order mode a row is dragged: it lifts and follows, the others slide aside, and the order is saved", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&myaccounts=1");
  await startOrdering(page);
  const [discord, twitch] = [rowsOf(page).nth(1), rowsOf(page).nth(2)];
  const [d, t] = [await boxOf(discord), await boxOf(twitch)];
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2);
  await page.mouse.down();
  const stop = await startTracking(page, { discord, twitch });
  await page.mouse.move(d.x + d.width / 2, t.y + t.height / 2 + 4, { steps: 8 });
  await spend(page, 400);
  const frames = await stop();
  const last = frames.at(-1)!.seen;
  // Held: it follows the pointer, above the others, lifted; Twitch has slid up into its place, gliding.
  expect.soft(last.discord!.box!.y).toBeGreaterThan(d.y + 20);
  expect.soft(last.twitch!.box!.y).toBeLessThan(t.y - 20);
  const between = frames.filter((f) => f.seen.twitch!.box!.y < t.y - 1 && f.seen.twitch!.box!.y > d.y + 1);
  expect.soft(between.length).toBeGreaterThan(0);
  expect.soft(await discord.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe("none");
  // Solid while held: the rows it passes over don't show through.
  const fill = await discord.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect.soft(fill).toBe(await computed(page, "background-color", "var(--lift-fill)"));
  await observe(page, info, { discord, twitch }, () => page.mouse.up());
  await expect.soft.poll(() => shownOrder(page)).toEqual(["henrique.b", "riquelive", "rique"]);
  // Still so once the save has answered: then the list shows the order the server kept.
  await spend(page, 400);
  expect.soft(await shownOrder(page)).toEqual(["henrique.b", "riquelive", "rique"]);
  // With reduced motion, the rows jump to their places: no frame between.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openScene(page, "page=profile&myaccounts=1");
  await startOrdering(page);
  const [held, below] = [rowsOf(page).nth(1), rowsOf(page).nth(2)];
  const [h, b] = [await boxOf(held), await boxOf(below)];
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  const calm = await startTracking(page, { below });
  await page.mouse.move(h.x + h.width / 2, b.y + b.height / 2 + 4, { steps: 8 });
  await spend(page, 400);
  const still = (await calm()).filter((f) => f.seen.below!.box!.y < b.y - 1 && f.seen.below!.box!.y > h.y + 1);
  expect.soft(still).toHaveLength(0);
  await page.mouse.up();
});

test("F-profile-page.26 in order mode a focused row moves with the arrow keys, keeping the focus", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&myaccounts=1");
  await startOrdering(page);
  const move = moveButton(page, "Discord");
  await move.focus();
  await observe(page, info, { card: findMeOn(page) }, () => page.keyboard.press("ArrowDown"));
  await expect.soft.poll(() => shownOrder(page)).toEqual(["henrique.b", "riquelive", "rique"]);
  await expect.soft(moveButton(page, "Discord")).toBeFocused();
  await expect.soft(moveButton(page, "Discord")).toHaveAccessibleName("Move Discord, 3 of 3");
});
