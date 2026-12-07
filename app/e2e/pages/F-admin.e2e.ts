import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { computed, LOOK } from "../support/looks.ts";
import { openScene } from "../support/open.ts";
import { boxOf } from "../support/geometry.ts";
import { observe } from "../support/observe.ts";
import { expectCut, expectTipOnRest, expectWhole, FITTING_NAME, LONG_NAME, nameIn } from "../support/names.ts";

const requests = (page: Page) => page.getByRole("region", { name: /^Waiting for access/ });
const members = (page: Page) => page.getByRole("region", { name: /^Members/ });
/** A card's count, in the chip beside its title. */
const countOf = (card: ReturnType<typeof requests>, n: number) => card.getByText(String(n), { exact: true });

test("F-admin.1 an admin sees who's waiting and who's in, in counted cards under Admin's head", async ({
  page,
}, info) => {
  await openScene(page, "page=admin");
  const waiting = page.getByRole("heading", { level: 2, name: "Waiting for access" });
  const inside = page.getByRole("heading", { level: 2, name: "Members" });
  const enter = page.getByRole("link", { name: "Enter room" });
  await observe(page, info, { waiting, inside, enter }, async () => {
    await page.mouse.move(1, 1);
  });
  const banner = page.getByRole("banner");
  await expect.soft(banner.getByRole("img", { name: "Xovê" })).toBeVisible();
  // Alone, it wears the room's header: Enter room, no page bar.
  await expect.soft(enter).toHaveAttribute("href", "/room");
  await expect.soft(page.getByRole("link", { name: "Back to the room" })).toHaveCount(0);
  await expect.soft(waiting).toBeVisible();
  await expect.soft(page.getByRole("heading", { level: 1, name: "Admin" })).toBeVisible();
  await expect.soft(page.getByText("1 waiting · 1 member", { exact: true })).toBeVisible();
  await expect.soft(countOf(requests(page), 1)).toBeVisible();
  await expect.soft(countOf(members(page), 1)).toBeVisible();
  const request = requests(page).getByRole("listitem");
  await expect.soft(request).toContainText("Marina Costa");
  await expect.soft(request).toContainText("marina@example.com");
  // 90 minutes ago: in whole hours passed, rounded down.
  await expect.soft(request.locator("time")).toHaveText("1 h ago");
  await expect.soft(request).toContainText("“Hi, it's Marina from the Friday games.”");
  await expect.soft(request.getByRole("button", { name: "Approve" })).toBeEnabled();
  await expect.soft(request.getByRole("button", { name: "Decline" })).toBeEnabled();
  await expect.soft(inside).toBeVisible();
  const member = members(page).getByRole("listitem");
  await expect.soft(member).toContainText("Rafa Lima");
  await expect.soft(member).toContainText("rafa@example.com");
  await expect.soft(member.getByRole("button", { name: "Remove" })).toBeVisible();
  await expect
    .soft(page.getByText("Removing someone signs them out everywhere. They can ask for access again.", { exact: true }))
    .toBeVisible();
});

test("F-admin.2 Approve takes the request off the list, and the card counts none", async ({ page }, info) => {
  await openScene(page, "page=admin");
  const approve = page.getByRole("button", { name: "Approve" });
  await observe(page, info, { approve }, async () => {
    await approve.click();
  });
  await expect.soft(page.getByText("No one is waiting right now.", { exact: true })).toBeVisible();
  await expect.soft(countOf(requests(page), 0)).toBeVisible();
  await expect.soft(page.getByText("Marina Costa")).toHaveCount(0);
  await expect.soft(page.getByRole("alert")).toHaveCount(0);
  await expect.soft(members(page).getByRole("listitem")).toContainText("Rafa Lima");
});

test("F-admin.3 Decline takes the request off the list too", async ({ page }, info) => {
  await openScene(page, "page=admin");
  const decline = page.getByRole("button", { name: "Decline" });
  await observe(page, info, { decline }, async () => {
    await decline.click();
  });
  await expect.soft(page.getByText("No one is waiting right now.", { exact: true })).toBeVisible();
  await expect.soft(countOf(requests(page), 0)).toBeVisible();
  await expect.soft(page.getByRole("alert")).toHaveCount(0);
});

test("F-admin.4 Remove asks first, with Remove and Cancel, and Cancel takes it back", async ({ page }, info) => {
  await openScene(page, "page=admin");
  const row = members(page).getByRole("listitem");
  const remove = row.getByRole("button", { name: "Remove", exact: true });
  await observe(page, info, { remove }, async () => {
    await remove.click();
  });
  // The act, not the person: the row already says who.
  await expect.soft(row.getByRole("button")).toHaveText(["Rafa Lima", "Remove", "Cancel"]);
  await expect.soft(row).toContainText("Rafa Lima");
  await row.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(row.getByRole("button", { name: "Remove", exact: true })).toBeVisible();
  await expect.soft(row.getByRole("button", { name: "Cancel" })).toHaveCount(0);
});

test("F-admin.5 confirming Remove takes him off the members", async ({ page }, info) => {
  await openScene(page, "page=admin");
  const row = members(page).getByRole("listitem");
  await row.getByRole("button", { name: "Remove", exact: true }).click();
  await row.getByRole("button", { name: "Cancel" }).waitFor();
  const confirm = row.getByRole("button", { name: "Remove", exact: true });
  await observe(page, info, { confirm }, async () => {
    await confirm.click();
  });
  await expect.soft(page.getByText("Rafa Lima")).toHaveCount(0);
  await expect.soft(countOf(members(page), 0)).toBeVisible();
  await expect.soft(page.getByRole("alert")).toHaveCount(0);
});

test("F-admin.6 a member's name opens their profile; the browser's back returns to Admin", async ({ page }, info) => {
  await openScene(page, "page=admin&router=browser");
  const name = members(page).getByRole("button", { name: "Open Rafa Lima's profile" });
  await observe(page, info, { name }, async () => {
    await name.click();
  });
  // Admin was alone, so the profile is too.
  await expect.soft(page.getByRole("heading", { level: 1, name: "Rafa" })).toBeVisible();
  expect.soft(new URL(page.url()).pathname).toBe("/u/P0000003");
  await page.goBack();
  await expect.soft(countOf(members(page), 1)).toBeVisible();
});

test("F-admin.7 an admin among the members says Admin in a solid red pill, and can't be removed", async ({
  page,
}, info) => {
  await openScene(page, "page=admin&withAdmin=1");
  const row = members(page).getByRole("listitem").filter({ hasText: "Bia Rocha" });
  await observe(page, info, { row }, async () => {
    await page.mouse.move(1, 1);
  });
  const badge = row.getByText("Admin", { exact: true });
  await expect.soft(badge).toHaveCSS("background-color", await computed(page, "background-color", LOOK.accent));
  await expect.soft(badge).toHaveCSS("color", await computed(page, "color", LOOK.accentInk));
  await expect.soft(row.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  await expect.soft(countOf(members(page), 2)).toBeVisible();
});

test("F-admin.8 a long name on the admin page is cut, whole in its tooltip", async ({ page }, info) => {
  await openScene(page, "page=admin&long=1");
  const name = nameIn(page.getByRole("main"), LONG_NAME);
  await observe(page, info, { name }, () => expectTipOnRest(page, name));
  await expectCut(name);
  await expectWhole(page.getByText("marina@example.com", { exact: true }));
  await expect.soft(page.getByText("“Hi, it's Marina from the Friday games.”")).toBeVisible();
  const rafa = members(page).getByRole("listitem");
  await expectWhole(rafa.getByRole("button", { name: `Open ${FITTING_NAME}'s profile` }));
  // Remove at the row's end.
  const remove = await boxOf(rafa.getByRole("button", { name: "Remove", exact: true }));
  const row = await boxOf(rafa);
  expect.soft(row.x + row.width - (remove.x + remove.width)).toBeLessThan(40);
});
