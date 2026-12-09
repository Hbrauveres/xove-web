// My Find me on in its cases: the card, its rows and their names in order, order mode on.
import type { Locator, Page } from "@playwright/test";

/** The Find me on card on my page. */
export const findMeOn = (page: Page): Locator => page.getByRole("region", { name: "Find me on" });

/** Its rows, top to bottom. */
export const rowsOf = (page: Page): Locator => findMeOn(page).getByRole("listitem");

/** The networks in the order the rows show them. */
export async function shownOrder(page: Page): Promise<string[]> {
  const rows = await rowsOf(page).all();
  return Promise.all(rows.map(async (r) => ((await r.innerText()).split("\n")[0] ?? "").trim()));
}

/** Order mode, from the card's round Reorder button. */
export async function startOrdering(page: Page): Promise<void> {
  await findMeOn(page).getByRole("button", { name: "Reorder" }).click();
  await findMeOn(page).getByRole("button", { name: "Done" }).waitFor();
}

/** A row's grip while ordering, by network: the button the arrow keys move it with. */
export const moveButton = (page: Page, network: string): Locator =>
  findMeOn(page).getByRole("button", { name: `Move ${network},` });
