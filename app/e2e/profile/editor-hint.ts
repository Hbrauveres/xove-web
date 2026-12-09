import type { Locator, Page } from "@playwright/test";
import { expect } from "../support/fixtures.ts";

/** "Click and drag to adjust" in an editor, shown: there and not faded out. */
export async function expectHint(editor: Locator) {
  const hint = editor.getByText("Click and drag to adjust", { exact: true });
  await expect.soft(hint).toBeVisible();
  await expect.soft(hint).toHaveCSS("opacity", "1");
}

/**
 * Checks the hint before a drag, while the photo is held, after it's let go and after a zoom from the keyboard on
 * the editor's zoom slider: it's there every time.
 */
export async function expectHintThroughAnEdit(page: Page, editor: Locator, photo: Locator) {
  await expectHint(editor);
  const box = (await photo.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2 + 10, { steps: 6 });
  await expectHint(editor);
  await page.mouse.up();
  await expectHint(editor);
  await editor.getByRole("slider").first().focus();
  await page.keyboard.press("ArrowRight");
  await expectHint(editor);
}
