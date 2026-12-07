import type { Locator } from "@playwright/test";

/** What a banner or the editor's cover is painted with: the CSS background its component sets. */
export const paintOf = (banner: Locator) =>
  banner.evaluate((el: HTMLElement) => el.style.getPropertyValue("--banner-paint"));

/**
 * The colour a banner's paint shows at a place (percent across and down), as `[r, g, b]`: its picture drawn on a
 * canvas of the picture's own size and read there; a plain colour is the colour.
 */
export function colourAt(banner: Locator, x: number, y: number): Promise<number[]> {
  return banner.evaluate(
    async (el: HTMLElement, { x, y }) => {
      const paint = el.style.getPropertyValue("--banner-paint");
      const url = /url\("([^"]+)"\)/.exec(paint)?.[1];
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("no canvas");
      if (!url) {
        context.fillStyle = paint;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      }
      const picture = new Image();
      picture.src = url;
      await picture.decode();
      [canvas.width, canvas.height] = [picture.width, picture.height];
      context.drawImage(picture, 0, 0);
      const at = [
        Math.min(picture.width - 1, Math.floor((x / 100) * picture.width)),
        Math.min(picture.height - 1, Math.floor((y / 100) * picture.height)),
      ];
      return [...context.getImageData(at[0] ?? 0, at[1] ?? 0, 1, 1).data.slice(0, 3)];
    },
    { x, y },
  );
}

/** How far apart two colours are: the largest difference of any channel. */
export const colourGap = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - (b[i] ?? 0))));
