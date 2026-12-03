import { afterEach, expect, it, vi } from "vitest";
import { IMAGE_REFUSED } from "./constants/image.constants";
import { imageService } from "./image.service";

const file = (type: string) => new File([new Uint8Array(8)], "a", { type });

afterEach(() => vi.unstubAllGlobals());

it("refuses a file of another type before opening it", async () => {
  const decode = vi.fn();
  vi.stubGlobal("createImageBitmap", decode);

  await expect(imageService.open(file("image/gif"))).rejects.toThrow(IMAGE_REFUSED);
  expect(decode).not.toHaveBeenCalled();
});

it("refuses a file the browser can't decode: a text named .png", async () => {
  vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("not an image")));

  await expect(imageService.open(file("image/png"))).rejects.toThrow(IMAGE_REFUSED);
});

it("draws the kept part at the exact size asked", async () => {
  const drawImage = vi.fn();
  const pixels = new Uint8ClampedArray([0, 0, 0, 255]);
  const toBlob = vi.fn((done: BlobCallback, type?: string) => done(new Blob([], { type: type ?? "" })));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
    getImageData: () => ({ data: pixels }),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(toBlob);
  const image = {} as ImageBitmap;

  const blob = await imageService.crop(image, { x: 10, y: 20, width: 300, height: 100 }, { width: 1500, height: 500 });

  expect(drawImage).toHaveBeenCalledWith(image, 10, 20, 300, 100, 0, 0, 1500, 500);
  expect(blob.type).toBe("image/jpeg");
  vi.restoreAllMocks();
});
