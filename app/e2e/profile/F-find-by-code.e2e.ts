import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";
import { headerOf } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { expectCut, expectTipOnRest, LONG_NAME, nameIn, expectWhole } from "../support/names.ts";

/** The results' list, under its heading. */
const results = (page: Page) => page.getByRole("list", { name: "People" });
/** The full profile, as a layer over the room. */
const layerOf = (page: Page, name: string) => page.getByRole("dialog", { name });

test("F-find-by-code.1 a whole code, in any case and with or without its dash, finds that person", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.fill("p000-0004");
    // Its answer comes after a short wait: the record closes once it's there.
    await expect.soft(results(page)).toBeVisible();
  });
  const ana = page.getByRole("button", { name: "Ana P000-0004" });
  await expect.soft(ana).toBeVisible();
  await ana.click();
  const layer = layerOf(page, "Ana");
  await expect.soft(layer).toBeVisible();
  await expect.soft(layer.getByRole("heading", { level: 1, name: "Ana" })).toBeVisible();
});

test("F-find-by-code.2 part of a name finds everyone with it, each with their code", async ({ page }, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.fill("ma");
  });
  await expect.soft(results(page)).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Marina P000-0002" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Rafa P000-0003" })).toHaveCount(0);
});

test("F-find-by-code.3 nothing found says so: part of a code, or a name no one has", async ({ page }, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.fill("P000");
    // Its answer comes after a short wait: the record closes once it's there.
    await expect.soft(page.getByText('No one called "P000". A code has 8 characters.', { exact: true })).toBeVisible();
  });
  await search.fill("zz");
  await expect.soft(page.getByText('No one called "zz" or with that code.', { exact: true })).toBeVisible();
});

test("F-find-by-code.4 past the searches' limit, it says when to try again", async ({ page }, info) => {
  await openScene(page, "s=live&searches=used");
  const search = headerOf(page).search;
  await observe(page, info, { search }, async () => {
    await search.fill("ma");
  });
  await expect.soft(page.getByText("Too many searches. Try again in 40 s.", { exact: true })).toBeVisible();
});

test("F-find-by-code.7 Enter opens the first result's full profile, with no popup in between", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await search.fill("ma");
  await page.getByRole("button", { name: "Marina P000-0002" }).waitFor();
  await observe(page, info, { search }, async () => {
    await search.press("Enter");
  });
  await expect.soft(layerOf(page, "Marina")).toBeVisible();
  await expect.soft(page.getByRole("dialog", { name: "Marina's profile" })).toHaveCount(0);
  await expect.soft(results(page)).toHaveCount(0);
});

test("F-find-by-code.8 Escape hides the results, the field keeping its words", async ({ page }, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  await search.fill("ma");
  await results(page).waitFor();
  await observe(page, info, { search }, async () => {
    await search.press("Escape");
  });
  await expect.soft(results(page)).toHaveCount(0);
  await expect.soft(search).toHaveValue("ma");
  await expect.soft(search).toBeVisible();
  await expect.soft(search).toBeFocused();
});

test("F-find-by-code.9 a long name in the results is cut, whole in its tooltip", async ({ page }, info) => {
  await openScene(page, "s=live&long=1");
  const search = headerOf(page).search;
  await search.fill("ma");
  await expect(results(page)).toBeVisible();
  const marina = results(page).getByRole("button", { name: /^Maria Eduarda Albuquerque Santos / });
  await observe(page, info, { marina }, () => expectTipOnRest(page, marina));
  await expectCut(nameIn(marina, LONG_NAME));
  await expectWhole(marina.getByText("P000-0002", { exact: true }));
});
