import { expect, test, type Page } from "@playwright/test";
import { headerOf } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";

const field = (page: Page) => page.getByRole("searchbox", { name: "Find someone by name or code" });

test("F-find-by-code.1 a whole code, in any case and with or without its dash, finds that person", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.click();
    await field(page).fill("p000-0004");
  });
  const ana = page.getByRole("button", { name: "Ana, P000-0004" });
  await expect.soft(ana).toBeVisible();
  await ana.click();
  await expect.soft(page.getByRole("dialog", { name: "Ana's profile" })).toBeVisible();
});

test("F-find-by-code.2 part of a name finds everyone with it, each with their code", async ({ page }, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.click();
    await field(page).fill("ma");
  });
  await expect.soft(page.getByRole("button", { name: "Marina, P000-0002" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Rafa, P000-0003" })).toHaveCount(0);
});

test("F-find-by-code.3 nothing found says so: part of a code, or a name no one has", async ({ page }, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.click();
    await field(page).fill("P000");
  });
  await expect.soft(page.getByText('No one called "P000". A code has 8 characters.', { exact: true })).toBeVisible();
  await field(page).fill("zz");
  await expect.soft(page.getByText('No one called "zz" or with that code.', { exact: true })).toBeVisible();
});

test("F-find-by-code.4 past the searches' limit, it says when to try again", async ({ page }, info) => {
  await openScene(page, "s=live&searches=used");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.click();
    await field(page).fill("ma");
  });
  await expect.soft(page.getByText("Too many searches. Try again in 40 s.", { exact: true })).toBeVisible();
});
