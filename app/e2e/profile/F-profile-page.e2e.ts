import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { boxOf } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { stageOf } from "../support/stage.ts";
import { MY_CODE } from "../../src/testing/factories/person-code.factory.ts";
import { openMine } from "../header/header.ts";

const nameBox = (page: Page) => page.getByRole("textbox", { name: "Name" });
const heading = (page: Page, name = "Henrique Brauveres") => page.getByRole("heading", { level: 1, name });
/** My picture, chosen through its round button and its popup's crop. */
async function choosePicture(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Change your picture" }).click();
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await popup.getByLabel("Choose a picture").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await expect(popup.getByRole("slider", { name: "Zoom" })).toBeVisible();
  await popup.getByRole("button", { name: "Save" }).click();
  await expect(popup).toHaveCount(0);
}
/** A small opaque PNG, for the picture: 64 × 64 pixels of one colour. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAeklEQVR4nO3PUQkAIBTAwBfMEMY2liH8OITBAtzm7PV1wwUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWPHYB/FJBPPKcubgAAAAASUVORK5CYII=",
  "base64",
);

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

test("F-profile-page.6 the picture's button opens its popup, where a new one is chosen, cropped and kept", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const button = page.getByRole("button", { name: "Change your picture" });
  await observe(page, info, { button }, async () => {
    await page.getByRole("article").locator("[data-initial]").first().hover();
    await expect(button).toHaveCSS("opacity", "1");
    await choosePicture(page);
  });
  await button.click();
  await expect.soft(page.getByRole("button", { name: "Remove picture" })).toBeVisible();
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

test("F-profile-page.12 removing the picture asks in its popup; the banner's picture is chosen and removed in its editor", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  await choosePicture(page);
  const button = page.getByRole("button", { name: "Change your picture" });
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await observe(page, info, { popup }, async () => {
    await button.click();
    await popup.getByRole("button", { name: "Remove picture" }).click();
  });
  await expect.soft(popup.getByText("Remove your picture?")).toBeVisible();
  await popup.getByRole("button", { name: "Keep" }).click();
  await expect.soft(popup.getByRole("button", { name: "Remove picture" })).toBeVisible();
  await popup.getByRole("button", { name: "Remove picture" }).click();
  await popup.getByRole("button", { name: "Remove", exact: true }).click();
  await expect.soft(popup).toHaveCount(0);
  await expect.soft(page.getByRole("article").locator("[data-initial]").first()).toBeVisible();
  // The banner's button opens its editor; a picture chosen on Image, cropped, and saved there.
  await page.getByRole("button", { name: "Change your banner" }).click();
  const banner = page.getByRole("dialog", { name: "Your banner" });
  await banner.getByRole("tab", { name: "Image" }).click();
  await expect.soft(banner.getByRole("button", { name: "Remove" })).toHaveCount(0);
  await banner.getByLabel("Choose a banner").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await expect.soft(banner.getByRole("slider", { name: "Zoom" })).toBeVisible();
  await banner.getByRole("button", { name: "Use this image" }).click();
  await banner.getByRole("button", { name: "Save" }).click();
  await expect.soft(banner).toHaveCount(0);
  // It opens on Image now; removing it there leaves nothing to save on Image.
  await page.getByRole("button", { name: "Change your banner" }).click();
  await expect.soft(banner.getByRole("tab", { name: "Image" })).toHaveAttribute("aria-selected", "true");
  await banner.getByRole("button", { name: "Remove" }).click();
  await expect.soft(banner.getByText("No image yet")).toBeVisible();
  await expect.soft(banner.getByRole("button", { name: "Save" })).toBeDisabled();
  await banner.getByRole("tab", { name: "Colours" }).click();
  await banner.getByRole("button", { name: "Save" }).click();
  await expect.soft(banner).toHaveCount(0);
  await page.getByRole("button", { name: "Change your banner" }).click();
  await banner.getByRole("tab", { name: "Image" }).click();
  await expect.soft(banner.getByRole("button", { name: "Choose an image" })).toBeVisible();
});

test("F-profile-page.13 over the room, Esc closes only the window on my profile, one step at a time", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  await openMine(page);
  await page.getByRole("button", { name: "Your profile" }).click();
  const layer = page.getByRole("dialog", { name: "Henrique Brauveres" });
  await layer.waitFor();
  await choosePicture(page);
  // The picture's popup: Esc in the crop goes back to the picture, nothing kept.
  const popup = page.getByRole("dialog", { name: "Your picture" });
  await page.getByRole("button", { name: "Change your picture" }).click();
  await popup.getByLabel("Choose a picture").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  const zoom = popup.getByRole("slider", { name: "Zoom" });
  await zoom.waitFor();
  await observe(page, info, { popup }, async () => {
    await page.keyboard.press("Escape");
  });
  await expect.soft(zoom).toHaveCount(0);
  await expect.soft(popup.getByRole("button", { name: "Choose a new picture" })).toBeVisible();
  // Esc at "Remove your picture?" is Keep; Esc at the picture closes the popup only.
  await popup.getByRole("button", { name: "Remove picture" }).click();
  await page.keyboard.press("Escape");
  await expect.soft(popup.getByText("Remove your picture?")).toHaveCount(0);
  await expect.soft(popup.getByRole("button", { name: "Remove picture" })).toBeVisible();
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
