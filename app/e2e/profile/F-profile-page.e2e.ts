import { expect, test, type Page } from "@playwright/test";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { MY_CODE } from "../../src/testing/factories/person-code.factory.ts";

const nameBox = (page: Page) => page.getByRole("textbox", { name: "Name" });
const save = (page: Page) => page.getByRole("button", { name: "Save", exact: true });
/** My profile, in edit mode: Edit profile clicked (no address opens it any more). */
async function editing(page: Page, extra = ""): Promise<void> {
  await openScene(page, `page=profile${extra}`);
  await page.getByRole("button", { name: "Edit profile" }).click();
  await nameBox(page).waitFor();
}
/** A small opaque PNG, for the picture: 64 × 64 pixels of one colour. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAeklEQVR4nO3PUQkAIBTAwBfMEMY2liH8OITBAtzm7PV1wwUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWPHYB/FJBPPKcubgAAAAASUVORK5CYII=",
  "base64",
);

test("F-profile-page.1 my page shows my profile as others see it, with Edit profile", async ({ page }, info) => {
  await openScene(page, "page=profile&router=browser");
  const name = page.getByRole("heading", { level: 1, name: "Henrique Brauveres" });
  const edit = page.getByRole("button", { name: "Edit profile" });
  await observe(page, info, { name, edit }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(page.getByRole("article", { name: "Your profile" })).toBeVisible();
  // /profile opened my own code's address.
  expect.soft(new URL(page.url()).pathname).toBe(`/u/${MY_CODE}`);
  await expect.soft(page.getByRole("region", { name: "Profile code" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Copy profile code" })).toBeVisible();
  await expect.soft(page.getByText(/^Joined [A-Z][a-z]{2} \d{4}$/)).toBeVisible();
  // Alone, under the room's header: no bar of its own.
  await expect.soft(page.getByRole("link", { name: "Enter room" })).toHaveAttribute("href", "/room");
  await expect.soft(page.getByRole("link", { name: "Back to the room" })).toHaveCount(0);
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
});

test("F-profile-page.2 Edit turns each piece into its control; Save keeps a new name and About", async ({
  page,
}, info) => {
  await openScene(page, "page=profile");
  const edit = page.getByRole("button", { name: "Edit profile" });
  await observe(page, info, { edit }, async () => {
    await edit.click();
    await nameBox(page).fill("Veres");
    await page.getByRole("textbox", { name: "About you (optional)" }).fill("Building Xovê.");
    await save(page).click();
  });
  await expect.soft(page.getByRole("heading", { level: 1, name: "Veres" })).toBeVisible();
  await expect.soft(page.getByText("Building Xovê.", { exact: true })).toBeVisible();
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
  // The old name became a previous name.
  await expect.soft(page.getByRole("button", { name: "Previous names" })).toBeVisible();
});

test("F-profile-page.3 Cancel leaves edit mode and drops the changes", async ({ page }, info) => {
  await editing(page);
  const cancel = page.getByRole("button", { name: "Cancel" });
  await observe(page, info, { cancel }, async () => {
    await nameBox(page).fill("Someone else");
    await cancel.click();
  });
  await expect.soft(page.getByRole("heading", { level: 1, name: "Henrique Brauveres" })).toBeVisible();
  await expect.soft(page.getByRole("textbox")).toHaveCount(0);
});

test("F-profile-page.4 past the third change in 30 minutes, the name says when the next is allowed", async ({
  page,
}, info) => {
  await editing(page, "&renames=0");
  const name = nameBox(page);
  await observe(page, info, { name }, async () => {
    await name.fill("Veres");
  });
  await expect.soft(name).toHaveAttribute("aria-invalid", "true");
  await expect.soft(page.getByText(/^You've changed your name 3 times in 30 minutes\. Next change at /)).toBeVisible();
  await expect.soft(save(page)).toBeDisabled();
});

test("F-profile-page.5 an account is added in its dialog, and Save shows it under Find me on", async ({
  page,
}, info) => {
  await editing(page);
  const add = page.getByRole("button", { name: "Add an account" });
  await observe(page, info, { add }, async () => {
    await add.click();
    const dialog = page.getByRole("dialog", { name: "Add an account" });
    await dialog.getByText("Bluesky", { exact: true }).click();
    await dialog.getByRole("textbox", { name: "Your name on Bluesky" }).fill("veres.bsky.social");
    await dialog.getByRole("textbox", { name: "Link" }).fill("https://bsky.app/profile/veres.bsky.social");
    await dialog.getByRole("button", { name: "Add" }).click();
  });
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await expect.soft(page.getByRole("button", { name: "Move Bluesky, 1 of 1" })).toBeVisible();
  await save(page).click();
  const accounts = page.getByRole("list", { name: "Find me on" });
  await expect.soft(accounts).toContainText("veres.bsky.social");
});

test("F-profile-page.6 a picture is chosen, placed in its crop and kept", async ({ page }, info) => {
  await editing(page);
  const change = page.getByRole("button", { name: "Change picture" });
  await observe(page, info, { change }, async () => {
    await page.getByLabel("Choose a picture").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
    const crop = page.getByRole("dialog", { name: "Your picture" });
    await expect(crop.getByRole("slider", { name: "Zoom" })).toBeVisible();
    await crop.getByRole("button", { name: "Save" }).click();
  });
  await expect.soft(page.getByRole("dialog")).toHaveCount(0);
  await expect.soft(page.getByRole("button", { name: "Remove picture" })).toBeVisible();
});

test("F-profile-page.7 someone's page shows their profile, with no way to change it", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002");
  const name = page.getByRole("heading", { level: 1, name: "Marina" });
  await observe(page, info, { name }, async () => {
    await page.mouse.move(1, 1);
  });
  await expect.soft(page.getByRole("article", { name: "Marina's profile" })).toBeVisible();
  await expect.soft(page.getByText("Friday games and too much coffee.", { exact: true })).toBeVisible();
  await expect.soft(page.getByRole("list", { name: "Find me on" })).toContainText("marina.c");
  await expect.soft(page.getByRole("button", { name: "Copy profile code" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Edit profile" })).toHaveCount(0);
  await expect.soft(page.getByRole("textbox", { name: "Name" })).toHaveCount(0);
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
  await editing(page);
  await page.getByLabel("Choose a picture").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await page.getByRole("dialog", { name: "Your picture" }).getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("button", { name: "Remove picture" })).toBeVisible();
  expect.soft(await pictureInFront(page)).toBe(true);
  // Someone's page, the same way.
  await openScene(page, "page=person&code=P0000002");
  expect.soft(await pictureInFront(page)).toBe(true);
});
