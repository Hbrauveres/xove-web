// What the header's cases share: the bar and its buttons, their panels, and the room's streams
// stopping and starting (the harness's hooks) with the activity's news of it.
import type { Locator, Page } from "@playwright/test";
import { glassUnderBreakingParentsWhile } from "../support/glass.ts";
import * as harness from "../support/harness.ts";
import { wakeStage } from "../support/open.ts";
import { stageOf } from "../support/stage.ts";
import { untilStill } from "../support/timing.ts";

/** The header and its parts, found as a screen reader hears them. */
export function headerOf(page: Page) {
  const bar = page.getByRole("banner");
  return {
    bar,
    wordmark: bar.getByRole("img", { name: "Xovê" }),
    search: bar.getByRole("searchbox", { name: "Find someone by name or code" }),
    bell: bar.getByRole("button", { name: /^Activity/ }),
    people: bar.getByRole("button", { name: /people? here$/ }),
    me: bar.getByRole("button", { name: /: account(,|$)/ }),
  };
}

/** The header's panels, by their names; the people drawer beside the stage, gone while it's folded. */
export const activityList = (page: Page) => page.getByRole("dialog", { name: "Activity" });
export const peopleDrawer = (page: Page) => page.getByRole("complementary", { name: "People in this room" });
export const myMenu = (page: Page) => page.getByRole("dialog", { name: "Account" });

/** A panel opened from its button, its unroll over. */
export async function openFrom(button: Locator, panel: Locator): Promise<void> {
  await button.click();
  await panel.waitFor();
  await untilStill(panel);
}

/**
 * My menu opened and settled: a press while it unrolls can be lost (the row under the pointer moves
 * between the press and the release, on a busy machine).
 */
export const openMine = (page: Page): Promise<void> =>
  openFrom(page.getByRole("button", { name: /: account/ }), myMenu(page));

/**
 * A panel opened from its button, checked as glass: what breaks a blur on any frame of its unroll
 * (`broken`), and how many pieces of glass it is (`pieces`: glass not sitting on other glass of it).
 */
export async function openAsGlass(page: Page, button: Locator, panel: Locator) {
  const broken = await glassUnderBreakingParentsWhile(page, () => openFrom(button, panel));
  const pieces = await panel.evaluate((root) => {
    const glass = (e: Element) => getComputedStyle(e).backdropFilter !== "none";
    const all = [root, ...root.querySelectorAll("*")].filter(glass);
    return all.filter((e) => !all.some((o) => o !== e && o.contains(e))).length;
  });
  return { broken, pieces };
}

/** A panel rolled back up: it leaves the page once it's rolled up. */
export const rolledUp = (panel: Locator): Promise<void> => panel.waitFor({ state: "detached" });

/** The header's news settled: what slides into the bell is in place. */
const newsIn = (page: Page) => untilStill(headerOf(page).bar);

/** Every stream stops (the harness's hook), and the activity has the news. */
export async function everyoneStops(page: Page): Promise<void> {
  await harness.everyoneStops(page);
  await headerOf(page)
    .bell.and(page.getByRole("button", { name: /turned off their camera/ }))
    .waitFor();
  await newsIn(page);
}

/** Marina starts sharing her screen (the harness's hook), and the activity has the news. */
export async function marinaGoesLive(page: Page): Promise<void> {
  await harness.marinaGoesLive(page);
  await page.getByRole("button", { name: /^Activity: Marina started sharing/ }).waitFor();
  await newsIn(page);
}

/** I share my screen from the stage's Go live menu, and the stage shows it. */
export async function iShareMyScreen(page: Page): Promise<void> {
  await wakeStage(page);
  await page.getByRole("button", { name: "Go live" }).click();
  await page.getByRole("menuitem", { name: "Share your screen" }).click();
  await page.getByRole("button", { name: "Stop sharing your screen" }).waitFor();
  await page.getByRole("button", { name: /^Activity: You started sharing/ }).waitFor();
  await stageOf(page).locator(`video[aria-label="Your shared screen"]`).waitFor();
  await untilStill(page);
}

/** A computed style of the element. */
export const styleOf = (target: Locator, prop: string) =>
  target.first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

/** The Admin view switched from my menu (an admin's), then the menu closed by Esc. */
export async function switchAdminView(page: Page): Promise<void> {
  await openMine(page);
  await myMenu(page).getByRole("switch", { name: "Admin view" }).click();
  await page.keyboard.press("Escape");
  await rolledUp(myMenu(page));
}

/**
 * The steps a person's place in the drawer goes through while `act` runs, in order, each said once:
 * out, blank, glide, in, idle (opening or folding), twice for a switch.
 */
export async function shapeSteps(holder: Locator, act: () => Promise<void>): Promise<string[]> {
  await holder.evaluate((el) => {
    const seen: string[] = [];
    (el as unknown as { __steps: string[] }).__steps = seen;
    new MutationObserver(() => {
      const phase = el.getAttribute("data-phase") ?? "";
      if (seen.at(-1) !== phase) seen.push(phase);
    }).observe(el, { attributes: true, attributeFilter: ["data-phase"] });
  });
  await act();
  // The steps end at rest: read them once the place is idle, not when nothing seems to move.
  await holder.and(holder.page().locator('[data-phase="idle"]')).waitFor();
  return holder.evaluate((el) => (el as unknown as { __steps: string[] }).__steps);
}

/** A person's place in the drawer (their row, or their card), by their name. */
export const placeOf = (drawer: Locator, name: string) =>
  drawer.locator("[data-phase]").filter({ has: drawer.page().getByText(name, { exact: true }) });
