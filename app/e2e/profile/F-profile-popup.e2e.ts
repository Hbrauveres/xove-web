import { expect, test, type Page } from "@playwright/test";
import { headerOf, openFrom, peoplePanel } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { untilStill } from "../support/timing.ts";

/** Someone's popup, opened from their row in the people panel. */
async function popupOf(page: Page, row: string, name: string) {
  const panel = peoplePanel(page);
  await openFrom(headerOf(page).people, panel);
  await panel.getByRole("button", { name: row }).click();
  const popup = page.getByRole("dialog", { name });
  await popup.waitFor();
  await untilStill(popup);
  return popup;
}

test("F-profile-popup.1 someone's popup shows their profile, with copy and their page", async ({ page }, info) => {
  await openScene(page, "s=live");
  const people = headerOf(page).people;
  await observe(page, info, { people }, async () => {
    await popupOf(page, "Marina's profile", "Marina's profile");
  });
  const popup = page.getByRole("dialog", { name: "Marina's profile" });
  await expect.soft(popup.getByRole("heading", { level: 2, name: "Marina" })).toBeVisible();
  await expect.soft(popup).toContainText("Friday games and too much coffee.");
  await expect.soft(popup.getByRole("list", { name: "Find me on" }).getByRole("listitem")).toHaveCount(2);
  await expect.soft(popup.getByRole("button", { name: "Copy profile code" })).toBeVisible();
  await expect.soft(popup.getByRole("link", { name: "Open Marina's profile" })).toHaveAttribute("href", "/u/P0000002");
  await expect.soft(popup.getByRole("link", { name: "Edit your profile" })).toHaveCount(0);
  // The code is never written out in the popup.
  await expect.soft(popup).not.toContainText("P000");
});

test("F-profile-popup.2 Copy profile code copies it, and the toast says it once", async ({ page, context }, info) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openScene(page, "s=live");
  const popup = await popupOf(page, "Marina's profile", "Marina's profile");
  const copy = popup.getByRole("button", { name: "Copy profile code" });
  await observe(page, info, { copy }, async () => {
    await copy.click();
  });
  await expect.soft(page.getByText("Copied Marina's code P000-0002", { exact: true })).toBeVisible();
  expect.soft(await page.evaluate(() => navigator.clipboard.readText())).toBe("P000-0002");
});

test("F-profile-popup.3 the arrow after the name shows the names they had", async ({ page }, info) => {
  await openScene(page, "s=live");
  const popup = await popupOf(page, "Marina's profile", "Marina's profile");
  const arrow = popup.getByRole("button", { name: "Previous names" });
  await observe(page, info, { arrow }, async () => {
    await arrow.click();
  });
  await expect.soft(popup.getByRole("region", { name: "Previous names" })).toContainText("Mari");
  // Not mine: nothing to hide.
  await expect.soft(popup.getByRole("button", { name: /^Remove / })).toHaveCount(0);
});

test("F-profile-popup.4 my own popup has a pencil to my page in edit mode", async ({ page }, info) => {
  await openScene(page, "s=live");
  const people = headerOf(page).people;
  await observe(page, info, { people }, async () => {
    await popupOf(page, "Your profile", "Your profile");
  });
  const popup = page.getByRole("dialog", { name: "Your profile" });
  await expect.soft(popup.getByRole("link", { name: "Edit your profile" })).toHaveAttribute("href", "/profile?edit");
  await expect.soft(popup.getByRole("button", { name: "Copy profile code" })).toBeVisible();
});
