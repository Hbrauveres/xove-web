import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { boxOf } from "../support/geometry.ts";
import { headerOf, switchAdminView } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { zoomTo } from "../support/zoom.ts";
import { observe } from "../support/observe.ts";

/** The profile's Comments card. */
const card = (page: Page) => page.getByRole("region", { name: "Comments" });
const commentBy = (page: Page, name: string, text: string) =>
  card(page)
    .getByRole("article", { name: `${name}'s comment` })
    .filter({ hasText: text });

test("F-profile-comments.1 a profile shows its comments, each reply under its comment", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002&comments=1");
  const comments = card(page);
  await observe(page, info, { comments }, async () => {
    await page.mouse.move(1, 1);
  });
  const asked = commentBy(page, "Rafa", "Friday again?");
  const answer = commentBy(page, "Marina", "Always.");
  await expect.soft(asked).toBeVisible();
  await expect.soft(answer).toBeVisible();
  const a = await boxOf(asked.first());
  const b = await boxOf(answer);
  // The reply sits under its comment, set in from it.
  expect.soft(b.y).toBeGreaterThan(a.y);
  expect.soft(b.x).toBeGreaterThan(a.x);
  // Mine, on someone else's: not shown here.
  await expect.soft(comments).not.toContainText("Nice stream yesterday.");
});

test("F-profile-comments.2 I leave a comment and reply to one; both show, the reply under its comment", async ({
  page,
}, info) => {
  await openScene(page, "page=person&code=P0000002&comments=1");
  const leave = card(page).getByRole("button", { name: "Leave a comment" });
  await observe(page, info, { leave }, async () => {
    await leave.click();
    await card(page).getByRole("textbox").fill("Count me in.");
    await card(page).getByRole("button", { name: "Send" }).click();
  });
  const mine = commentBy(page, "Henrique Brauveres", "Count me in.");
  await expect.soft(mine).toBeVisible();
  await commentBy(page, "Rafa", "Friday again?").first().getByRole("button", { name: "Reply" }).click();
  await card(page)
    .getByRole("textbox", { name: /^Reply to Rafa/ })
    .fill("Me too.");
  await card(page).getByRole("button", { name: "Send" }).click();
  const reply = commentBy(page, "Henrique Brauveres", "Me too.");
  await expect.soft(reply).toBeVisible();
  const asked = await boxOf(commentBy(page, "Rafa", "Friday again?").first());
  const answered = await boxOf(reply);
  expect.soft(answered.x).toBeGreaterThan(asked.x);
});

test("F-profile-comments.3 a comment over 500 characters is refused, and says so", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002&comments=1");
  await card(page).getByRole("button", { name: "Leave a comment" }).click();
  const box = card(page).getByRole("textbox");
  await box.fill("a".repeat(501));
  const send = card(page).getByRole("button", { name: "Send" });
  await observe(page, info, { box }, async () => {
    await send.click();
  });
  await expect.soft(card(page).getByRole("alert")).toHaveText("A comment holds up to 500 characters.");
  await expect.soft(box).toHaveAttribute("aria-invalid", "true");
  // The words stay, to be cut.
  await expect.soft(box).toHaveValue("a".repeat(501));
});

test("F-profile-comments.4 Delete shows only on what I may delete, and asks first", async ({ page }, info) => {
  await openScene(page, "page=person&code=P0000002&comments=1");
  // Rafa's, on Marina's profile: neither mine nor on my profile, and I'm no admin.
  await expect
    .soft(commentBy(page, "Rafa", "Friday again?").first().getByRole("button", { name: "Delete" }))
    .toHaveCount(0);
  await card(page).getByRole("button", { name: "Leave a comment" }).click();
  await card(page).getByRole("textbox").fill("Oops.");
  await card(page).getByRole("button", { name: "Send" }).click();
  const mine = commentBy(page, "Henrique Brauveres", "Oops.");
  const del = mine.getByRole("button", { name: "Delete" });
  await observe(page, info, { del }, async () => {
    await del.click();
  });
  const ask = page
    .getByRole("dialog")
    .filter({ has: page.getByRole("button", { name: "Delete" }) })
    .last();
  await expect.soft(ask).toBeVisible();
  await ask.getByRole("button", { name: "Delete" }).click();
  await expect.soft(mine).toHaveCount(0);
  await expect.soft(commentBy(page, "Rafa", "Friday again?").first()).toBeVisible();
});

test("F-profile-comments.5 turning mine off hides them; on, the same comments are back", async ({ page }, info) => {
  await openScene(page, "page=profile&comments=1");
  const options = card(page).getByRole("button", { name: "Comment options" });
  const menu = page.getByRole("dialog", { name: "Comment options" });
  const comments = menu.getByRole("switch", { name: "Comments" });
  const icon = menu.locator("[data-icon]");
  await expect.soft(commentBy(page, "Rafa", "Nice stream yesterday.")).toBeVisible();
  await options.click();
  // One row: the bubble, "Comments" and its switch, on.
  await expect.soft(menu.getByRole("switch")).toHaveCount(1);
  await expect.soft(comments).toBeChecked();
  await expect.soft(icon).toHaveAttribute("data-icon", "comment");
  await observe(page, info, { comments: card(page), menu }, async () => {
    await comments.click();
  });
  // Off: the switch off, the bubble crossed, the words the same, the menu still open.
  await expect.soft(comments).not.toBeChecked();
  await expect.soft(icon).toHaveAttribute("data-icon", "comment-off");
  await expect.soft(menu).toContainText("Comments");
  await expect.soft(card(page)).toContainText("Comments are off: no one sees them, you included.");
  await expect.soft(commentBy(page, "Rafa", "Nice stream yesterday.")).toHaveCount(0);
  await comments.click();
  await expect.soft(comments).toBeChecked();
  await expect.soft(commentBy(page, "Rafa", "Nice stream yesterday.")).toBeVisible();
});

test("F-profile-comments.6 on a profile whose comments are off, no one can leave one", async ({ page }, info) => {
  await openScene(page, "page=profile&comments=off");
  const comments = card(page);
  await observe(page, info, { comments }, async () => {
    await page.mouse.move(1, 1);
  });
  await comments.getByRole("button", { name: "Comment options" }).click();
  await expect.soft(page.getByRole("switch", { name: "Comments" })).not.toBeChecked();
  await expect.soft(comments.getByRole("button", { name: "Leave a comment" })).toHaveCount(0);
  await expect.soft(comments.getByRole("article")).toHaveCount(0);
});

test('F-profile-comments.7 over the room, Esc at "Delete this comment?" keeps the comment and the profile', async ({
  page,
}, info) => {
  await openScene(page, "s=live&comments=1");
  await headerOf(page).search.fill("ma");
  await page.getByRole("button", { name: "Marina P000-0002" }).click();
  const layer = page.getByRole("dialog", { name: "Marina" });
  await layer.waitFor();
  await card(page).getByRole("button", { name: "Leave a comment" }).click();
  await card(page).getByRole("textbox").fill("Oops.");
  await card(page).getByRole("button", { name: "Send" }).click();
  const mine = commentBy(page, "Henrique Brauveres", "Oops.");
  await mine.getByRole("button", { name: "Delete" }).click();
  const ask = page.getByRole("dialog", { name: "Delete this comment?" });
  await ask.waitFor();
  await observe(page, info, { ask }, async () => {
    await page.keyboard.press("Escape");
  });
  await expect.soft(ask).toHaveCount(0);
  await expect.soft(mine).toBeVisible();
  await expect.soft(layer).toBeVisible();
});

test("F-profile-comments.8 an admin deletes someone else's comment only with the Admin view on", async ({
  page,
}, info) => {
  await openScene(page, "page=person&code=P0000002&comments=1&admin=1");
  const theirs = commentBy(page, "Rafa", "Friday again?").first();
  await expect.soft(theirs).toBeVisible();
  // Off: as a member, no Delete on Rafa's comment on Marina's profile.
  await expect.soft(theirs.getByRole("button", { name: "Delete" })).toHaveCount(0);

  const comments = card(page);
  await observe(page, info, { comments }, async () => {
    await switchAdminView(page);
  });
  await expect.soft(theirs.getByRole("button", { name: "Delete" })).toBeVisible();
  await expect.soft(commentBy(page, "Marina", "Always.").getByRole("button", { name: "Delete" })).toBeVisible();

  // Switched off again: Rafa's Delete goes, as a member's.
  await switchAdminView(page);
  await expect.soft(theirs.getByRole("button", { name: "Delete" })).toHaveCount(0);
});

test('F-profile-comments.9 zoomed in, "Leave a comment" stays inside its card: its words at 250%, its bubble alone at 400%', async ({
  page,
}, info) => {
  for (const [percent, words] of [
    [250, true],
    [400, false],
  ] as const) {
    await zoomTo(page, percent);
    await openScene(page, "page=person&code=P0000002&comments=1");
    const leave = card(page).getByRole("button", { name: "Leave a comment" });
    await observe(page, info, { leave }, () => page.mouse.move(1, 1));
    const [b, c] = [await boxOf(leave), await boxOf(card(page))];
    expect.soft(b.x + b.width, `${percent}%`).toBeLessThanOrEqual(c.x + c.width);
    // Its words whole, or only its bubble, round, on the title's line.
    await expect.soft(leave.getByText("Leave a comment"), `${percent}%`).toBeVisible({ visible: words });
    if (!words) expect.soft(b.width, `${percent}%`).toBeCloseTo(b.height, 0);
    const title = await boxOf(card(page).getByRole("heading", { name: "Comments" }));
    expect.soft(Math.abs(b.y + b.height / 2 - (title.y + title.height / 2)), `${percent}%`).toBeLessThan(4);
  }
});
