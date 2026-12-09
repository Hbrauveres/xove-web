import type { Locator } from "@playwright/test";
import { boxOf } from "../support/geometry.ts";

/** Every fade (CSS mask) drawn in an editor's card, on its elements or their `::before` layers. */
export function fadesIn(editor: Locator): Promise<string[]> {
  return editor.evaluate((card) => {
    const found = new Set<string>();
    for (const el of [card, ...card.querySelectorAll("*")])
      for (const layer of [null, "::before"]) {
        const mask = getComputedStyle(el, layer).maskImage;
        if (mask && mask !== "none") found.add(mask);
      }
    return [...found];
  });
}

/** The space, in px, between the bottom of what sits over the title and the title itself. */
export async function gapAbove(editor: Locator, over: Locator): Promise<number> {
  const [above, title] = await Promise.all([boxOf(over), boxOf(editor.getByRole("heading", { level: 2 }))]);
  return title.y - (above.y + above.height);
}
