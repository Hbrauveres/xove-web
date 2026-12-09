import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { headerOf, openFrom, openMine, peopleDrawer } from "../header/header.ts";
import { boxOf, overlap } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { untilStill } from "../support/timing.ts";
import { paintOf } from "./banner-paint.ts";
import { choosePhoto } from "./profile-images.ts";
import { expectHintThroughAnEdit } from "./editor-hint.ts";
import { fadesIn, gapAbove } from "./editor-top.ts";

/** My banner's editor, opened from the banner's round button on my page. */
async function openEditor(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Change your banner" }).click();
  const editor = page.getByRole("dialog", { name: "Your banner" });
  await editor.waitFor();
  // Opened: it grows in, and a size read on the way is short.
  await untilStill(editor);
  return editor;
}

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
  // Nothing changed yet: nothing to save.
  await expect.soft(editor.getByRole("button", { name: "Save" })).toBeDisabled();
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

test("F-banner-editor.3 the Palette shows only the colours in use, the card gliding to fit; one colour keeps its strength and dot", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const palette = editor.getByRole("radiogroup", { name: "Palette" });
  const tall = async () => (await editor.boundingBox())!.height;
  const before = await tall();
  await observe(page, info, { editor }, async () => {
    await palette.getByText("1", { exact: true }).click();
    // The card glides to its new height: the picture is taken once it's settled.
    await untilStill(editor);
  });
  await expect.soft(swatch(editor, 1)).toBeEnabled();
  await expect.soft(swatch(editor, 2)).toHaveCount(0);
  await expect.soft(swatch(editor, 3)).toHaveCount(0);
  await expect.soft(editor.getByRole("slider", { name: "Colour 1's strength" })).toBeEnabled();
  await expect.soft(editor.getByRole("radiogroup", { name: "Type" })).toHaveCount(0);
  await expect.soft(dot(editor, 1)).toBeVisible();
  await untilStill(editor);
  expect.soft(await tall()).toBeLessThan(before);
  await palette.getByText("3", { exact: true }).click();
  await expect.soft(swatch(editor, 3)).toBeEnabled();
  await expect.soft(dot(editor, 3)).toBeVisible();
  await untilStill(editor);
  expect.soft(await tall()).toBeGreaterThan(before - 1);
});

test("F-banner-editor.4 a dot moves its colour, ends included, and the others stay; a dot stays wholly on the cover", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await editor.getByRole("radiogroup", { name: "Palette" }).getByText("3", { exact: true }).click();
  await expect.soft(editor.getByRole("radiogroup", { name: "Type" })).toHaveCount(0);
  const before = [await dotAt(editor, 1), await dotAt(editor, 2)];
  const painted = await paintOf(coverOf(editor));
  // The far bottom corner, away from the other two dots, so the drag can't reach them.
  const to = { x: before[0]!.width - 30, y: before[0]!.height - 20 };
  await observe(page, info, { cover: coverOf(editor) }, async () => {
    await dragDot(page, editor, 3, to);
  });
  // The last dot goes where it's put; the others stay where they were.
  const last = await dotAt(editor, 3);
  expect.soft(Math.abs(last.x - to.x)).toBeLessThan(3);
  expect.soft(Math.abs(last.y - to.y)).toBeLessThan(3);
  for (const [i, was] of before.entries()) {
    const now = await dotAt(editor, i + 1);
    expect.soft(Math.abs(now.x - was.x) + Math.abs(now.y - was.y)).toBeLessThan(2);
  }
  expect.soft(await paintOf(coverOf(editor))).not.toBe(painted);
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

test("F-banner-editor.7 the tabs switch their panels; Colours shows the colours while a photo waits on Image", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const tall = (await editor.boundingBox())?.height ?? 0;
  await observe(page, info, { editor }, async () => {
    await editor.getByRole("tab", { name: "Image" }).click();
  });
  await expect.soft(editor.getByText("No image yet")).toBeVisible();
  await expect.soft(swatch(editor, 1)).toBeHidden();
  // The card follows its panel's height a moment after the switch: shorter, once it has.
  await expect.poll(async () => (await editor.boundingBox())?.height ?? 0).toBeLessThan(tall);
  // A photo placed on Image waits there: Colours shows the colours and their dots, Image the photo again.
  await choosePhoto(page, editor, "banner");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await editor.getByRole("tab", { name: "Colours" }).click();
  await expect.soft(swatch(editor, 1)).toBeVisible();
  await expect.soft(editor.getByLabel("Your banner: drag to move")).toHaveCount(0);
  await expect.soft(dot(editor, 1)).toBeVisible();
  await editor.getByRole("tab", { name: "Image" }).click();
  await expect.soft(editor.getByLabel("Your banner: drag to move")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

test("F-banner-editor.8 the photo and the colours are both kept; the tab saved on says which shows", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  await editor.getByRole("tab", { name: "Image" }).click();
  // The cover is what's kept: the photo is placed on it, zoomed with the magnifiers, the slider or the wheel.
  await choosePhoto(page, editor, "banner");
  await expect.soft(coverOf(editor).getByLabel("Your banner: drag to move")).toBeVisible();
  await expect.soft(editor.getByText("100%")).toBeVisible();
  await editor.getByRole("button", { name: "Zoom in" }).click();
  await expect.soft(editor.getByText("120%")).toBeVisible();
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
  await expect.soft(editor.getByLabel("Your banner: drag to move")).toBeVisible();
  await observe(page, info, { banner: pageBanner(page) }, async () => {
    await editor.getByRole("button", { name: "Save" }).click();
  });
  await expect.soft(picture).toBeVisible();
  // The same address: the kept photo shows again, with no new image call.
  expect.soft(await picture.getAttribute("src")).toBe(address);
});

test("F-banner-editor.9 a Save in the room shows in my card at once", async ({ page }, info) => {
  await openScene(page, "s=live");
  await openMine(page);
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
  const drawer = peopleDrawer(page);
  await observe(page, info, { people: headerOf(page).people }, async () => {
    await openFrom(headerOf(page).people, drawer);
    await drawer.getByRole("button", { name: /^Your profile/ }).click();
  });
  const popup = drawer.getByRole("article", { name: "Your profile" });
  await popup.waitFor();
  expect.soft(await paintOf(popup.locator("[data-banner]"))).toBe(drawn);
});

test("F-banner-editor.10 a colour that comes into play gets the emptiest spot, never on another dot nor under the picture", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const palette = editor.getByRole("radiogroup", { name: "Palette" });
  await palette.getByText("2", { exact: true }).click();
  // The card glides to its new height: the dots are dragged once it's settled.
  await untilStill(editor);
  // Two dots in the top corners: the emptiest spot would be the bottom middle, under my picture.
  const width = (await coverOf(editor).boundingBox())!.width;
  await dragDot(page, editor, 1, { x: 12, y: 10 });
  await dragDot(page, editor, 2, { x: width - 12, y: 10 });
  await observe(page, info, { cover: coverOf(editor) }, async () => {
    await palette.getByText("3", { exact: true }).click();
    // The card glides to its new height: the picture is taken once it's settled.
    await untilStill(editor);
  });
  await expect.soft(dot(editor, 3)).toBeVisible();
  const [a, b, c] = [await dotAt(editor, 1), await dotAt(editor, 2), await dotAt(editor, 3)];
  for (const other of [a, b])
    expect.soft(Math.hypot(c.x - other.x, c.y - other.y)).toBeGreaterThanOrEqual(c.width / 4 - 2);
  const [third, face] = await Promise.all([boxOf(dot(editor, 3)), boxOf(editor.locator("[data-initial]").first())]);
  expect.soft(overlap(third, face)).toBe(false);
});

test("F-banner-editor.11 the photo is dragged and zoomed on the banner itself; there's no full-picture preview", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  const editor = await openEditor(page);
  const cover = coverOf(editor);
  await editor.getByRole("slider").waitFor();
  // The photo is drawn once, on the banner: no second drawing of the whole photo.
  await expect.soft(editor.locator("canvas")).toHaveCount(1);
  const area = (await cover.boundingBox())!;
  // Dragged down far: the photo follows until its top edge meets the banner's, and that part is the banner once saved.
  await observe(page, info, { cover }, async () => {
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.down();
    await page.mouse.move(area.x + area.width / 2, area.y + area.height * 3, { steps: 8 });
    await page.mouse.up();
  });
  // Zoomed in from the keyboard on the zoom slider: the saved banner keeps the zoom.
  await editor.getByRole("slider").focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  await editor.getByRole("button", { name: "Save" }).click();
  await expect.soft(editor).toHaveCount(0);
  // The address ends with the cut's left, top and width: zoomed in from the saved 1800 px, the cut is narrower.
  const src = (await pageBanner(page).locator("img").getAttribute("src")) ?? "";
  const width = Number(/#\d+,\d+,(\d+)$/.exec(src)?.[1]);
  expect.soft(width).toBeLessThan(1800);
});

test("F-banner-editor.12 Recent offers the banners used before: one is picked and saved, another forgotten", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  const editor = await openEditor(page);
  const recent = editor.getByRole("region", { name: "Recent" });
  const uses = recent.getByRole("button", { name: "Use this banner" });
  await expect.soft(uses).toHaveCount(2);
  await expect.soft(uses.first()).toHaveAttribute("aria-pressed", "true");
  await observe(page, info, { recent }, async () => {
    await uses.nth(1).click();
  });
  await expect.soft(uses.nth(1)).toHaveAttribute("aria-pressed", "true");
  await editor.getByRole("button", { name: "Save" }).click();
  await expect.soft(editor).toHaveCount(0);
  // The picked photo (its sky ends in #7fd1c7) is the banner now.
  await expect.soft(pageBanner(page).locator("img")).toHaveAttribute("src", /7fd1c7/);
  // Reopened: the one in use before can be forgotten, and stays gone.
  await openEditor(page);
  await uses.last().hover();
  await recent.getByRole("button", { name: "Forget this banner" }).click();
  await expect.soft(uses).toHaveCount(1);
  await editor.getByRole("button", { name: "Cancel" }).click();
  await openEditor(page);
  await expect.soft(uses).toHaveCount(1);
});

test("F-banner-editor.14 the banner's Click and drag to adjust stays through dragging, holding and zooming", async ({
  page,
}, info) => {
  await openScene(page, "page=profile&images=1");
  const editor = await openEditor(page);
  const photo = editor.getByLabel("Your banner: drag to move");
  await photo.waitFor();
  await observe(page, info, { editor }, async () => {
    await expectHintThroughAnEdit(page, editor, photo);
  });
});

test("F-banner-editor.13 both editors' banners fade the same eased way into the card, and the title sits as close under the face", async ({
  page,
}, info) => {
  // The picture's editor, with a photo: its fade, and the space between its hint and its title.
  await openScene(page, "page=profile&images=1");
  await page.getByRole("button", { name: "Change your picture" }).click();
  const picture = page.getByRole("dialog", { name: "Your picture" });
  await picture.getByLabel("Your picture: drag to move").waitFor();
  await untilStill(picture);
  const [pictureFades, pictureGap] = [
    await fadesIn(picture),
    await gapAbove(picture, picture.getByText("Click and drag to adjust", { exact: true })),
  ];
  // One fade, eased: many stops, not a straight ramp from solid to clear.
  expect.soft(pictureFades).toHaveLength(1);
  expect.soft(pictureFades[0]?.match(/rgba?\(/g)?.length ?? 0).toBeGreaterThanOrEqual(8);
  // Solid down to 58%, then the ease.
  expect.soft(pictureFades[0]).toContain("58%");

  await openScene(page, "page=profile");
  const editor = await openEditor(page);
  const face = editor.locator("[data-initial]").first();
  await observe(page, info, { editor }, async () => {
    await face.waitFor();
  });
  expect.soft(await fadesIn(editor)).toEqual(pictureFades);
  expect.soft(Math.abs((await gapAbove(editor, face)) - pictureGap)).toBeLessThanOrEqual(2);

  // On Image with a photo: the photo itself fades, the same way.
  await openScene(page, "page=profile&images=1");
  const onImage = await openEditor(page);
  await onImage.getByLabel("Your banner: drag to move").waitFor();
  const stage = onImage.locator("[data-stage='banner']").locator("..");
  expect.soft(await stage.evaluate((el) => getComputedStyle(el).maskImage)).toBe(pictureFades[0]);
});
