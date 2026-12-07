import type { Locator, Page } from "@playwright/test";

/** A photo as a PNG file, `width` × `height`, drawn in the page: a gradient, so a crop shows where it cut. */
export async function photoPng(page: Page, width: number, height: number): Promise<Buffer> {
  const data = await page.evaluate(
    ([w, h]) => {
      const canvas = document.createElement("canvas");
      canvas.width = w!;
      canvas.height = h!;
      const draw = canvas.getContext("2d")!;
      const fill = draw.createLinearGradient(0, 0, w!, h!);
      fill.addColorStop(0, "#2d2766");
      fill.addColorStop(1, "#f39a5b");
      draw.fillStyle = fill;
      draw.fillRect(0, 0, w!, h!);
      return canvas.toDataURL("image/png").split(",")[1]!;
    },
    [width, height],
  );
  return Buffer.from(data, "base64");
}

/** Chooses a photo file in an image editor, through its hidden file chooser (`Choose a picture file`, `… banner file`). */
export async function choosePhoto(page: Page, editor: Locator, kind: "picture" | "banner"): Promise<void> {
  const buffer = kind === "picture" ? await photoPng(page, 600, 600) : await photoPng(page, 1800, 600);
  await editor
    .getByLabel(`Choose a ${kind} file`)
    .setInputFiles({ name: `${kind}.png`, mimeType: "image/png", buffer });
  await editor.getByLabel(`Your ${kind}: drag to move`).waitFor();
}

/** Drags an editor's photo by `dx`, `dy` pixels from its middle. */
export async function dragPhoto(page: Page, editor: Locator, kind: "picture" | "banner", dx: number, dy: number) {
  const box = await editor.getByLabel(`Your ${kind}: drag to move`).boundingBox();
  if (!box) throw new Error("the photo isn't drawn");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps: 6 });
  await page.mouse.up();
}
