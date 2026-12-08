import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { observe } from "../support/observe.ts";
import { boxOf, centreX, centreY, windowBox } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { untilStill } from "../support/timing.ts";

/** In the room as a member from before profiles, with nothing of my own. */
const INVITED = "s=live&invite=1";
const cardOf = (page: Page) => page.getByRole("dialog", { name: "Set up your profile" });

async function invited(page: Page) {
  await openScene(page, INVITED);
  await cardOf(page).waitFor();
  await untilStill(cardOf(page));
}

/** The next visit, asking for the invite again: answered here, it stays answered. */
async function nextVisit(page: Page) {
  await openScene(page, INVITED);
  await untilStill(page);
  await expect.soft(cardOf(page)).toHaveCount(0);
}

test("F-profile-invite.1 a member from before profiles is invited over the dimmed room, which waits", async ({
  page,
}, info) => {
  await openScene(page, INVITED);
  const card = cardOf(page);
  await observe(page, info, { card }, () => card.waitFor());
  await expect.soft(card).toHaveAttribute("aria-modal", "true");
  await expect.soft(card).toContainText("Henrique Brauveres");
  for (const tile of ["Picture", "Banner", "About you", "Where to find you"])
    await expect.soft(card.getByRole("listitem").filter({ hasText: tile })).toBeVisible();
  await expect.soft(card.getByRole("button", { name: "Set up my profile" })).toBeFocused();
  const box = await boxOf(card);
  const win = windowBox(page);
  expect.soft(Math.abs(centreX(box) - centreX(win))).toBeLessThan(1);
  expect.soft(Math.abs(centreY(box) - centreY(win))).toBeLessThan(1);
  // A click on the room behind does nothing: the people button there opens no drawer.
  await page.mouse.click(win.width - 80, 30);
  await expect.soft(card).toBeVisible();
  await expect.soft(page.getByRole("complementary", { name: /people/i })).toHaveCount(0);
});

test("F-profile-invite.2 Set up my profile opens mine over the room, and the invite doesn't come back", async ({
  page,
}, info) => {
  await invited(page);
  const card = cardOf(page);
  await observe(page, info, { card }, () => card.getByRole("button", { name: "Set up my profile" }).click());
  await expect.soft(card).toHaveCount(0);
  // Mine, over the room, each piece ready to edit.
  const mine = page.getByRole("dialog", { name: "Henrique Brauveres" }).getByRole("article", { name: "Your profile" });
  await expect.soft(mine).toBeVisible();
  await expect.soft(mine.getByRole("button", { name: "Change your picture" })).toBeVisible();
  await expect.soft(mine.getByRole("button", { name: "Add a line" })).toBeVisible();
  await nextVisit(page);
});

test("F-profile-invite.3 Not now, or Esc, closes it in the room for good", async ({ page }, info) => {
  await invited(page);
  const card = cardOf(page);
  await observe(page, info, { card }, () => card.getByRole("button", { name: "Not now" }).click());
  await expect.soft(card).toHaveCount(0);
  await expect.soft(page.getByRole("article", { name: "Your profile" })).toHaveCount(0);
  await nextVisit(page);

  // Esc, on a fresh visit that hasn't answered.
  await page.evaluate(() => localStorage.clear());
  await invited(page);
  await page.keyboard.press("Escape");
  await expect.soft(card).toHaveCount(0);
  await nextVisit(page);
});
