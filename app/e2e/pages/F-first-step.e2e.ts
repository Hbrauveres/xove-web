import { expect, test } from "../support/fixtures.ts";
import { boxOf, centreX } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { choosePhoto, dragPhoto } from "../profile/profile-images.ts";

/** The harness's fake API, as far as these cases read it. */
type Server = { me: { name: string } | null };
const myName = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __server: Server }).__server.me?.name);

test("F-first-step.1 comes first, once, with Google's name, the initial, the code and what the picture and banner hold", async ({
  page,
}, info) => {
  await openScene(page, "page=set-up");
  const card = page.getByRole("region", { name: "Set up your profile" });
  await observe(page, info, { card }, async () => {
    await page.mouse.move(1, 1);
  });
  const parts = [
    // The face's initial; the Picture tile has its own, further down.
    card.locator("[data-initial='H']").first(),
    card.getByText("Henrique Brauveres", { exact: true }),
    card.getByText("P000-0999", { exact: true }),
    card.getByRole("heading", { name: "Set up your profile" }),
    card.getByRole("textbox", { name: "Name" }),
    card.getByRole("button", { name: /^Picture/ }),
    card.getByRole("button", { name: "Continue" }),
  ];
  for (const p of parts) await expect.soft(p).toBeVisible();
  await expect.soft(card.getByRole("textbox", { name: "Name" })).toHaveValue("Henrique Brauveres");
  await expect.soft(card.getByRole("button", { name: /^Picture/ })).toContainText("Just your initial");
  await expect.soft(card.getByRole("button", { name: /^Banner/ })).toContainText("Drawn from your code");
  const tops = await Promise.all(parts.map(async (l) => (await boxOf(l)).y));
  expect.soft([...tops].sort((a, b) => a - b)).toEqual(tops);
  await expect.soft(page.locator("[data-glow]")).toHaveCount(1);
  await expect.soft(page.getByRole("button", { name: "Go live" })).toHaveCount(0);
});

test("F-first-step.2 Continue saves the name and goes into the room", async ({ page }, info) => {
  await openScene(page, "page=set-up");
  const name = page.getByRole("textbox", { name: "Name" });
  await name.fill("Rique");
  const go = page.getByRole("button", { name: "Continue" });
  await observe(page, info, { go }, async () => {
    // From the keyboard: a pointer left where Continue was would lean the room's floor on some runs.
    await go.press("Enter");
  });
  await expect.soft(page.getByRole("button", { name: "Go live" })).toBeVisible();
  await expect.soft(page.getByRole("region", { name: "Set up your profile" })).toHaveCount(0);
  expect.soft(await myName(page)).toBe("Rique");
});

test("F-first-step.3 a name the profile refuses is said under it, and Continue waits", async ({ page }, info) => {
  await openScene(page, "page=set-up");
  const name = page.getByRole("textbox", { name: "Name" });
  const note = page.getByText("A name needs 2 to 32 characters.");
  await observe(page, info, { name, note }, async () => {
    await name.fill("R");
  });
  await expect.soft(note).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await expect.soft(page.getByRole("region", { name: "Set up your profile" })).toBeVisible();
});

test("F-first-step.4 a tile turns the card into its editor, in the same place; Cancel brings the step back", async ({
  page,
}, info) => {
  await openScene(page, "page=set-up");
  const step = page.getByRole("region", { name: "Set up your profile" });
  const middle = centreX(await boxOf(step));
  for (const [tile, title] of [
    [/^Picture/, "Your picture"],
    [/^Banner/, "Your banner"],
  ] as const) {
    const editor = page.getByRole("region", { name: title });
    await observe(page, info, { editor }, async () => {
      await step.getByRole("button", { name: tile }).click();
    });
    await expect.soft(editor).toBeVisible();
    await expect.soft(page.getByRole("dialog")).toHaveCount(0);
    expect.soft(Math.abs(centreX(await boxOf(editor)) - middle)).toBeLessThan(1);
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect.soft(step).toBeVisible();
  }
});

test("F-first-step.5 the glow follows the banner being edited", async ({ page }, info) => {
  await openScene(page, "page=set-up");
  await page.getByRole("button", { name: /^Banner/ }).click();
  const glow = page.locator("[data-glow]");
  const paint = () => glow.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--glow-paint"));
  await expect.soft(glow).toHaveCount(1);
  const before = await paint();
  expect.soft(before).not.toBe("");
  await observe(page, info, { glow }, async () => {
    await page.getByRole("button", { name: "Random colours" }).click();
  });
  expect.soft(await paint()).not.toBe(before);
});

test("F-first-step.6 a photo placed and saved from the step is the step's picture, and its tile says so", async ({
  page,
}, info) => {
  await openScene(page, "page=set-up");
  const step = page.getByRole("region", { name: "Set up your profile" });
  await step.getByRole("button", { name: /^Picture/ }).click();
  const editor = page.getByRole("region", { name: "Your picture" });
  await choosePhoto(page, editor, "picture");
  await dragPhoto(page, editor, "picture", 30, 20);
  await editor.getByRole("slider").focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await observe(page, info, { step }, async () => {
    await editor.getByRole("button", { name: "Save" }).click();
    await step.waitFor();
  });
  await expect.soft(editor).toHaveCount(0);
  await expect.soft(step.getByRole("button", { name: /^Picture/ })).toContainText("Your photo");
  // The face is the photo now, not the initial.
  await expect.soft(step.locator("img").first()).toBeVisible();
  await expect.soft(step.locator("[data-initial]")).toHaveCount(0);
});
