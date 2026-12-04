import { expect, test, type Page } from "@playwright/test";
import { headerOf } from "../header/header.ts";
import { openScene } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { boxOf } from "../support/geometry.ts";
import { ROLL_MS } from "../../src/shared/components/dropdown/constants/roll.constants.ts";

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
  const ana = page.getByRole("button", { name: "Ana P000-0004" });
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
  await expect.soft(page.getByRole("button", { name: "Marina P000-0002" })).toBeVisible();
  await expect.soft(page.getByRole("button", { name: "Rafa P000-0003" })).toHaveCount(0);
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

/** The search's holder, which says whether it's rolled out. */
const searchBox = (page: Page) => page.locator("[data-rolled]").filter({ has: field(page) });

/** The search's width every frame for `ms`, from now: the button's, then the field's while it rolls. */
const widthsFor = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    const widths: number[] = [];
    const end = performance.now() + ms;
    return new Promise<number[]>((done) => {
      const look = () => {
        const box = document.querySelector("[data-rolled] > :first-child") ?? document.querySelector("[data-rolled]");
        widths.push(box ? Math.round(box.getBoundingClientRect().width) : 0);
        if (performance.now() < end) requestAnimationFrame(look);
        else done(widths);
      };
      look();
    });
  }, ms);

test("F-find-by-code.5 the magnifier unrolls leftward into the field, its right end fixed, and rolls back", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  const start = await boxOf(search);
  let growing: number[] = [];
  await observe(page, info, { search }, async () => {
    const seen = widthsFor(page, ROLL_MS * 2);
    await search.click();
    growing = await seen;
  });
  const open = await boxOf(field(page).locator(".."));
  // Growing leftward, through the widths between: its right end where the button's was.
  expect.soft(growing.some((w) => w > start.width + 1 && w < open.width - 1)).toBe(true);
  expect.soft(growing.at(-1)).toBe(Math.round(open.width));
  expect.soft(Math.abs(open.x + open.width - (start.x + start.width))).toBeLessThan(1);
  const seen = widthsFor(page, ROLL_MS * 2);
  await page.keyboard.press("Escape");
  const shrinking = await seen;
  expect.soft(shrinking.some((w) => w > start.width + 1 && w < open.width - 1)).toBe(true);
  await expect.soft(field(page)).toHaveCount(0);
  await expect.soft(search).toBeFocused();
});

test("F-find-by-code.6 with reduced motion, the field is there at once", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openScene(page, "s=live");
  const search = headerOf(page).search;
  const start = await boxOf(search);
  await observe(page, info, { search }, async () => {
    await search.click();
    await expect(searchBox(page)).toHaveAttribute("data-rolled", "out");
  });
  const open = await boxOf(field(page).locator(".."));
  expect.soft(open.width).toBeGreaterThan(start.width * 2);
  expect.soft(Math.abs(open.x + open.width - (start.x + start.width))).toBeLessThan(1);
});
