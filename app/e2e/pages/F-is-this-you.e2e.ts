import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { boxOf } from "../support/geometry.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";

/** Google, as the harness plays it (`harness/google-window.ts`). */
type Google = { current: { url: string } | null; signIn: (me: object) => void };
const chooserUrl = (page: Page) =>
  page.evaluate(() => (window as unknown as { __google: Google }).__google.current?.url);

test("F-is-this-you.1 asked first, whichever page was opened: the profile and the Google email", async ({
  page,
}, info) => {
  await openScene(page, "page=is-this-you");
  const card = page.getByRole("region", { name: "Is this you?" });
  await observe(page, info, { card }, async () => {
    await page.mouse.move(1, 1);
  });
  const parts = [
    card.locator("[data-initial='HB']"),
    card.getByText("Henrique Brauveres", { exact: true }),
    card.getByText("P000-0999", { exact: true }),
    card.getByRole("heading", { name: "Is this you?" }),
    card.getByText("henrique@example.com", { exact: true }),
    card.getByRole("button", { name: "Continue as Henrique" }),
    card.getByRole("button", { name: "Use another account" }),
  ];
  for (const p of parts) await expect.soft(p).toBeVisible();
  await expect.soft(card.getByRole("img", { name: "Google" })).toBeVisible();
  const tops = await Promise.all(parts.map(async (l) => (await boxOf(l)).y));
  expect.soft([...tops].sort((a, b) => a - b)).toEqual(tops);
  await expect.soft(page.getByRole("button", { name: "Go live" })).toHaveCount(0);
});

test("F-is-this-you.2 Continue goes in", async ({ page }, info) => {
  await openScene(page, "page=is-this-you");
  const go = page.getByRole("button", { name: "Continue as Henrique" });
  await observe(page, info, { go }, async () => {
    // From the keyboard: the room's floor leans from a pointer over it, and a pointer left where
    // Continue was would lean it on some runs and not others.
    await go.press("Enter");
  });
  await expect.soft(page.getByRole("button", { name: "Go live" })).toBeVisible();
  await expect.soft(page.getByRole("region", { name: "Is this you?" })).toHaveCount(0);
});

test("F-is-this-you.3 Use another account opens Google's chooser; another account picked goes on as that person, Cancel signs out", async ({
  page,
}, info) => {
  await openScene(page, "page=is-this-you");
  const other = page.getByRole("button", { name: "Use another account" });
  const wait = page.getByRole("dialog", { name: "Waiting for Google" });
  await observe(page, info, { other, wait }, async () => {
    await other.click();
  });
  await expect.soft(wait).toBeVisible();
  expect.soft(await chooserUrl(page)).toContain("choose=1");
  await page.evaluate(() => (window as unknown as { __google: Google }).__google.signIn({ status: "NONE" }));
  await expect.soft(page.getByRole("button", { name: "Request access" })).toBeVisible();
  await expect.soft(page.getByText("henrique@example.com")).toHaveCount(0);

  await openScene(page, "page=is-this-you");
  await page.getByRole("button", { name: "Use another account" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect.soft(page.getByText("Got an invite? Start streaming now!")).toBeVisible();
  await expect.soft(page.getByText("henrique@example.com")).toHaveCount(0);
});
