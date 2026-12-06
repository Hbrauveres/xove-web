import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { headerOf, openFrom, peoplePanel } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { untilStill } from "../support/timing.ts";

/** A small opaque PNG, for the banner's picture: 64 × 64 pixels of one colour. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAeklEQVR4nO3PUQkAIBTAwBfMEMY2liH8OITBAtzm7PV1wwUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWPHYB/FJBPPKcubgAAAAASUVORK5CYII=",
  "base64",
);

/** My banner's editor, opened from the banner's round button on my page. */
async function openEditor(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Change your banner" }).click();
  const editor = page.getByRole("dialog", { name: "Your banner" });
  await editor.waitFor();
  // Opened: it grows in, and a size read on the way is short.
  await untilStill(editor);
  return editor;
}

/** What a banner is painted with, as its style gives it. */
const paintOf = (banner: Locator) => banner.evaluate((el: HTMLElement) => el.style.background);
const pageBanner = (page: Page) => page.getByRole("article").locator("[data-banner]").first();
const coverOf = (editor: Locator) => editor.locator("[data-cover]");
const swatch = (editor: Locator, n: number) => editor.getByRole("button", { name: `Colour ${n}`, exact: true });
const dot = (editor: Locator, n: number) => editor.getByRole("button", { name: `Colour ${n}'s place`, exact: true });
const backgroundOf = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

/** A dot's centre, in pixels from the cover's top left corner. */
async function dotAt(editor: Locator, n: number) {
  const [d, c] = await Promise.all([dot(editor, n).boundingBox(), coverOf(editor).boundingBox()]);
  if (!d || !c) throw new Error("the dot or the cover isn't drawn");
  return { x: d.x + d.width / 2 - c.x, y: d.y + d.height / 2 - c.y, width: c.width, height: c.height };
}

/** Drags a dot by its centre to a point, in pixels from the cover's top left corner. */
async function dragDot(page: Page, editor: Locator, n: number, to: { x: number; y: number }) {
  const [d, c] = await Promise.all([dot(editor, n).boundingBox(), coverOf(editor).boundingBox()]);
  if (!d || !c) throw new Error("the dot or the cover isn't drawn");
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2);
  await page.mouse.down();
  await page.mouse.move(c.x + to.x, c.y + to.y, { steps: 8 });
  await page.mouse.up();
}

test("F-banner-editor.1 the editor opens on what my banner shows, the generated one at first", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const shown = await paintOf(pageBanner(page));
  let editor = page.getByRole("dialog", { name: "Your banner" });
  await observe(page, info, { editor }, async () => {
    editor = await openEditor(page);
  });
  await expect.soft(editor.getByRole("tab", { name: "Colours" })).toHaveAttribute("aria-selected", "true");
  expect.soft(await paintOf(coverOf(editor))).toBe(shown);
  await expect.soft(editor.getByRole("button", { name: "Save" })).toBeEnabled();
});

test("F-banner-editor.2 Save shows the new banner at once; Cancel, Esc and a click outside change nothing", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const before = await paintOf(pageBanner(page));
  const editor = await openEditor(page);
  await editor.getByRole("slider", { name: "Colour 1's strength" }).fill("5");
  await editor.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(editor).toHaveCount(0);
  expect.soft(await paintOf(pageBanner(page))).toBe(before);
  await openEditor(page);
  await editor.getByRole("slider", { name: "Colour 1's strength" }).fill("5");
  await page.keyboard.press("Escape");
  await expect.soft(editor).toHaveCount(0);
  await openEditor(page);
  await editor.getByRole("slider", { name: "Colour 1's strength" }).fill("5");
  await page.mouse.click(4, 4);
  await expect.soft(editor).toHaveCount(0);
  expect.soft(await paintOf(pageBanner(page))).toBe(before);
  await openEditor(page);
  await editor.getByRole("slider", { name: "Colour 1's strength" }).fill("5");
  const drawn = await paintOf(coverOf(editor));
  await observe(page, info, { banner: pageBanner(page) }, async () => {
    await editor.getByRole("button", { name: "Save" }).click();
  });
  await expect.soft(editor).toHaveCount(0);
  expect.soft(await paintOf(pageBanner(page))).toBe(drawn);
  expect.soft(drawn).not.toBe(before);
});

test("F-banner-editor.3 the Palette greys the colours past its count; one colour is plain, with no type or dots", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const palette = editor.getByRole("radiogroup", { name: "Palette" });
  await observe(page, info, { editor }, async () => {
    await palette.getByText("1", { exact: true }).click();
  });
  await expect.soft(swatch(editor, 1)).toBeEnabled();
  await expect.soft(swatch(editor, 2)).toBeDisabled();
  await expect.soft(swatch(editor, 3)).toBeDisabled();
  await expect.soft(editor.getByRole("slider", { name: "Colour 1's strength" })).toBeDisabled();
  for (const type of await editor.getByRole("radiogroup", { name: "Type" }).getByRole("radio").all())
    await expect.soft(type).toBeDisabled();
  await expect.soft(dot(editor, 1)).toHaveCount(0);
  await palette.getByText("3", { exact: true }).click();
  await expect.soft(swatch(editor, 3)).toBeEnabled();
  await expect.soft(dot(editor, 3)).toBeVisible();
});

test("F-banner-editor.4 a dot moves its colour; in Bars the ends mirror each other; a dot stays wholly on the cover", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await editor.getByRole("radiogroup", { name: "Palette" }).getByText("2", { exact: true }).click();
  await dragDot(page, editor, 1, { x: 40, y: 30 });
  const spot = await dotAt(editor, 1);
  expect.soft(Math.abs(spot.x - 40)).toBeLessThan(3);
  await editor.getByRole("radiogroup", { name: "Type" }).getByText("Bars", { exact: true }).click();
  expect.soft(await paintOf(coverOf(editor))).toContain("linear-gradient");
  await observe(page, info, { cover: coverOf(editor) }, async () => {
    await dragDot(page, editor, 1, { x: 60, y: 20 });
  });
  const [a, b] = [await dotAt(editor, 1), await dotAt(editor, 2)];
  expect.soft(Math.abs(a.x + b.x - a.width)).toBeLessThan(3);
  expect.soft(Math.abs(a.y + b.y - a.height)).toBeLessThan(3);
  await dragDot(page, editor, 1, { x: -200, y: -200 });
  // Wholly on the cover, half a dot in, so it can be grabbed again under the card's rounded corner.
  const edge = await dotAt(editor, 1);
  expect.soft(edge.x).toBeGreaterThanOrEqual(10);
  expect.soft(edge.y).toBeGreaterThanOrEqual(10);
  await dragDot(page, editor, 1, { x: 80, y: 40 });
  expect.soft(Math.abs((await dotAt(editor, 1)).x - 80)).toBeLessThan(3);
});

test("F-banner-editor.5 a colour is chosen in Xovê's picker; Esc closes the picker only", async ({ page }, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await swatch(editor, 1).click();
  const picker = editor.getByRole("dialog", { name: "Colour 1" });
  await observe(page, info, { picker }, async () => {
    await picker.getByRole("button", { name: "Teal" }).click();
  });
  expect.soft(await backgroundOf(swatch(editor, 1))).toBe("rgb(47, 193, 201)");
  const code = picker.getByRole("textbox", { name: "Colour code" });
  await code.fill("#ff0000");
  await code.press("Enter");
  expect.soft(await backgroundOf(swatch(editor, 1))).toBe("rgb(255, 0, 0)");
  await page.keyboard.press("Escape");
  await expect.soft(picker).toHaveCount(0);
  await expect.soft(editor).toBeVisible();
});

test("F-banner-editor.6 the dice roll new colours, keeping what's locked; with everything kept they say why", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await editor.getByRole("radiogroup", { name: "Palette" }).getByText("2", { exact: true }).click();
  await editor.getByRole("button", { name: "Keep colour 1", exact: true }).click();
  const [kept, free] = [await backgroundOf(swatch(editor, 1)), await backgroundOf(swatch(editor, 2))];
  const dice = editor.getByRole("button", { name: "Random colours" });
  await observe(page, info, { editor }, async () => {
    await dice.click();
  });
  expect.soft(await backgroundOf(swatch(editor, 1))).toBe(kept);
  expect.soft(await backgroundOf(swatch(editor, 2))).not.toBe(free);
  await editor.getByRole("radiogroup", { name: "Palette" }).getByText("1", { exact: true }).click();
  await expect.soft(dice).toHaveAttribute("aria-disabled", "true");
  await dice.hover();
  await expect.soft(page.getByRole("tooltip")).toHaveText("Everything is kept. Unlock something to roll.");
});

test("F-banner-editor.7 the tabs switch their panels, the card taking each one's height", async ({ page }, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const tall = (await editor.boundingBox())?.height ?? 0;
  await observe(page, info, { editor }, async () => {
    await editor.getByRole("tab", { name: "Image" }).click();
  });
  await expect.soft(editor.getByRole("button", { name: "Choose an image" })).toBeVisible();
  await expect.soft(swatch(editor, 1)).toBeHidden();
  // The card follows its panel's height a moment after the switch: shorter, once it has.
  await expect.poll(async () => (await editor.boundingBox())?.height ?? 0).toBeLessThan(tall);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await editor.getByRole("tab", { name: "Colours" }).click();
  await expect.soft(swatch(editor, 1)).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

test("F-banner-editor.8 the picture and the colours are both kept; the tab saved on says which shows", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await editor.getByRole("tab", { name: "Image" }).click();
  await editor.getByLabel("Choose a banner").setInputFiles({ name: "wide.png", mimeType: "image/png", buffer: PNG });
  // The cover is the crop: the image is placed on it, zoomed under the tabs with the magnifiers or the slider.
  await expect.soft(editor.locator("[data-cover]").getByLabel(/Drag to place/)).toBeVisible();
  await expect.soft(editor.getByText("100%")).toBeVisible();
  await editor.getByRole("button", { name: "Zoom in" }).click();
  await expect.soft(editor.getByText("120%")).toBeVisible();
  // While cropping: one Cancel, which drops only the crop; "Select image" swaps the picture.
  await expect.soft(editor.getByRole("button", { name: "Cancel" })).toHaveCount(1);
  await expect.soft(editor.getByRole("button", { name: "Select image" })).toBeVisible();
  await editor.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(editor).toBeVisible();
  await expect.soft(editor.getByRole("slider", { name: "Zoom" })).toHaveCount(0);
  await editor.getByLabel("Choose a banner").setInputFiles({ name: "wide.png", mimeType: "image/png", buffer: PNG });
  await editor.getByRole("button", { name: "Use this image" }).click();
  await editor.getByRole("button", { name: "Save" }).click();
  const picture = pageBanner(page).locator("img");
  await expect.soft(picture).toBeVisible();
  const address = await picture.getAttribute("src");
  await openEditor(page);
  await editor.getByRole("tab", { name: "Colours" }).click();
  await editor.getByRole("button", { name: "Save" }).click();
  await expect.soft(picture).toHaveCount(0);
  await openEditor(page);
  await expect.soft(editor.getByRole("tab", { name: "Colours" })).toHaveAttribute("aria-selected", "true");
  await editor.getByRole("tab", { name: "Image" }).click();
  await expect.soft(editor.getByRole("button", { name: "Change image" })).toBeVisible();
  await observe(page, info, { banner: pageBanner(page) }, async () => {
    await editor.getByRole("button", { name: "Save" }).click();
  });
  await expect.soft(picture).toBeVisible();
  // The same address: the kept picture shows again, with no new upload.
  expect.soft(await picture.getAttribute("src")).toBe(address);
});

test("F-banner-editor.9 a Save in the room shows in my popup at once", async ({ page }, info) => {
  await openScene(page, "s=live");
  await page.getByRole("button", { name: /: account/ }).click();
  await page.getByRole("button", { name: "Your profile" }).click();
  const editor = await openEditor(page);
  const before = await paintOf(coverOf(editor));
  await editor.getByRole("slider", { name: "Colour 1's strength" }).fill("5");
  const drawn = await paintOf(coverOf(editor));
  expect(drawn).not.toBe(before);
  await editor.getByRole("button", { name: "Save" }).click();
  await expect(editor).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const panel = peoplePanel(page);
  await observe(page, info, { people: headerOf(page).people }, async () => {
    await openFrom(headerOf(page).people, panel);
    await panel.getByRole("button", { name: "Your profile" }).click();
  });
  const popup = page.getByRole("dialog", { name: "Your profile" });
  await popup.waitFor();
  expect.soft(await paintOf(popup.locator("[data-banner]"))).toBe(drawn);
});
