import { afterEach, expect, it, vi } from "vitest";
import { IMAGE_REFUSED, IMAGE_UNREACHABLE } from "./constants/image.constants";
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

it("sends a PNG or a JPEG as it is, without redrawing it", async () => {
  const png = file("image/png");
  const draw = vi.spyOn(HTMLCanvasElement.prototype, "getContext");

  await expect(imageService.forUpload(png, { width: 4000, height: 3000 } as ImageBitmap)).resolves.toBe(png);
  expect(draw).not.toHaveBeenCalled();
});

it("redraws a WebP whole, at its own size, as the API takes", async () => {
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
    getImageData: () => ({ data: new Uint8ClampedArray([0, 0, 0, 255]) }),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done, type) =>
    done(new Blob([], { type: type ?? "" })),
  );
  const image = { width: 2000, height: 900 } as ImageBitmap;

  const sent = await imageService.forUpload(file("image/webp"), image);

  expect(drawImage).toHaveBeenCalledWith(image, 0, 0, 2000, 900, 0, 0, 2000, 900);
  expect(sent.type).toBe("image/jpeg");
});

it("loads an original back from its address, and says so when it can't", async () => {
  const decoded = {} as ImageBitmap;
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(decoded));
  // the test browser loads no images: one that decodes, then one that fails
  const decode = vi.fn().mockResolvedValueOnce(undefined);
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = decode;
    },
  );

  await expect(imageService.load("/api/me/picture/originals/K7Q4M2XP")).resolves.toBe(decoded);
  decode.mockRejectedValueOnce(new Error("404"));
  await expect(imageService.load("/api/me/picture/originals/GONE0000")).rejects.toThrow(IMAGE_UNREACHABLE);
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
