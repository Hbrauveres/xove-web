// The browser's zoom on the 1920 × 1080 screen the cases run on (ADR-0130): zoomed to Z, a page is laid
// out in a window of 1920 / Z × 1080 / Z CSS pixels, which is what zooming changes for its layout.
import type { Page } from "@playwright/test";

/** The screen the cases run on, in CSS pixels at 100%. */
const SCREEN = { width: 1920, height: 1080 };

/** The page laid out as the browser zoomed to `percent` lays it out on that screen. */
export async function zoomTo(page: Page, percent: number): Promise<void> {
  const z = percent / 100;
  await page.setViewportSize({ width: Math.round(SCREEN.width / z), height: Math.round(SCREEN.height / z) });
}
