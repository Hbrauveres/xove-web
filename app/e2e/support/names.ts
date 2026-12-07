// A person's name as the app draws it (#286): whole, capped at about 20 characters of its font, cut
// with "…" past it, and said whole in the tooltip, which sits on it and pops, only when it's cut.
import type { Locator, Page } from "@playwright/test";
import { expect } from "./fixtures.ts";
import { restOn } from "./pointer.ts";
import { HOVER_REST_MS } from "./timing.ts";

/** The harness's long names (`&long=1`): the longest a name can be, and one that fits most places. */
export const LONG_NAME = "Maria Eduarda Albuquerque Santos";
export const FITTING_NAME = "Pizza com Fruki";

/** The name's own text, as shown: the element holding exactly it, never its tooltip's copy. */
export const nameIn = (where: Locator, name: string): Locator => where.getByText(name, { exact: true });

/** How the name is laid out: cut (more text than room), its width against 20 ch of its own font, its line count. */
export const layoutOf = (name: Locator) =>
  name.evaluate((el) => {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;width:20ch";
    el.append(probe);
    const cap = probe.getBoundingClientRect().width;
    probe.remove();
    const box = el.getBoundingClientRect();
    const line = parseFloat(getComputedStyle(el).lineHeight) || box.height;
    return {
      cut: el.scrollWidth > el.clientWidth,
      ellipsis: getComputedStyle(el).textOverflow === "ellipsis",
      withinCap: box.width <= cap + 0.5,
      lines: Math.round(box.height / line),
    };
  });

/** The name is cut with "…" at its cap, on one line. */
export async function expectCut(name: Locator): Promise<void> {
  const l = await layoutOf(name);
  expect.soft(l.cut).toBe(true);
  expect.soft(l.ellipsis).toBe(true);
  expect.soft(l.withinCap).toBe(true);
  expect.soft(l.lines).toBe(1);
}

/** The name shows whole: nothing cut. */
export async function expectWhole(name: Locator): Promise<void> {
  expect.soft((await layoutOf(name)).cut).toBe(false);
}

/** The tooltip showing now (a hidden one isn't in the accessibility tree). */
export const tipOf = (page: Page): Locator => page.getByRole("tooltip");

/**
 * Resting the pointer on `target` pops the tooltip with the whole name, alone, sat on the cut name like a
 * speech balloon: centred on it, just above it, its arrow pointing at it.
 */
export async function expectTipOnRest(page: Page, target: Locator, name = LONG_NAME): Promise<void> {
  await restOn(page, target, HOVER_REST_MS);
  await expect.soft(tipOf(page)).toHaveText(name);
  await expect.soft(tipOf(page)).toHaveAttribute("data-pop", /.+/);
  await expect.soft(tipOf(page)).toHaveAttribute("data-at", "above");
  const on = await target.evaluate((el) => {
    const texts = [el, ...el.querySelectorAll("*")];
    const cut = texts.findLast((e) => e.scrollWidth - e.clientWidth > 1);
    const tip = document.querySelector('[role="tooltip"][data-shown]');
    if (!cut || !tip) return null;
    const [c, t] = [cut.getBoundingClientRect(), tip.getBoundingClientRect()];
    return { off: Math.abs(t.left + t.width / 2 - (c.left + c.width / 2)), gap: c.top - t.bottom };
  });
  expect.soft(on?.off).toBeLessThan(1.5);
  // 8 px above the letters, a little more from the name's box: close, never a row away.
  expect.soft(on?.gap).toBeGreaterThan(0);
  expect.soft(on?.gap).toBeLessThan(14);
}
