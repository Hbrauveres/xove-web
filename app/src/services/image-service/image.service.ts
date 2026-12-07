import { IMAGE_REFUSED, IMAGE_UNREACHABLE, JPEG_QUALITY } from "./constants/image.constants";
import type { CropRect, PixelSize } from "./types/image.types";
import { allOpaque } from "./utils/all-opaque.util";
import { sentAsIs } from "./utils/upload-file.util";
import { usableFile } from "./utils/usable-file.util";

/** A file that can't be used, said in words for the person. */
export class ImageRefused extends Error {
  constructor() {
    super(IMAGE_REFUSED);
  }
}

/** A kept image that couldn't be loaded back, said in words for the person. */
class ImageUnreachable extends Error {
  constructor() {
    super(IMAGE_UNREACHABLE);
  }
}

/**
 * Pictures and banners in the browser: it opens a chosen file (any format it decodes, upright, as the
 * API turns it), gets it ready to send (the API only ever gets a PNG or a JPEG), and loads a kept
 * original back. `imageService` is the one instance.
 */
class ImageService {
  /** Opens a chosen file; a wrong type, a file over 5 MB or one that isn't really an image is refused. */
  async open(file: File): Promise<ImageBitmap> {
    if (!usableFile(file)) throw new ImageRefused();
    try {
      return await createImageBitmap(file);
    } catch {
      throw new ImageRefused();
    }
  }

  /** The file to send for a photo: a PNG or a JPEG as it is; another kind redrawn whole, at its own size. */
  async forUpload(file: File, image: ImageBitmap): Promise<Blob> {
    if (sentAsIs(file)) return file;
    const size = { width: image.width, height: image.height };
    return this.crop(image, { x: 0, y: 0, ...size }, size);
  }

  /** One of my kept originals, from its address (the session's cookie goes with it, as for any image). */
  async load(address: string): Promise<ImageBitmap> {
    const image = new Image();
    image.src = address;
    try {
      await image.decode();
      return await createImageBitmap(image);
    } catch {
      throw new ImageUnreachable();
    }
  }

  /** Draws `rect` of the image at `size`: a JPEG when nothing shows through, a PNG otherwise. */
  async crop(image: ImageBitmap, rect: CropRect, size: PixelSize): Promise<Blob> {
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const draw = canvas.getContext("2d");
    if (!draw) throw new ImageRefused();
    draw.imageSmoothingQuality = "high";
    draw.drawImage(image, rect.x, rect.y, rect.width, rect.height, 0, 0, size.width, size.height);
    const opaque = allOpaque(draw.getImageData(0, 0, size.width, size.height).data);
    const type = opaque ? "image/jpeg" : "image/png";
    return new Promise((done, failed) =>
      canvas.toBlob((blob) => (blob ? done(blob) : failed(new ImageRefused())), type, JPEG_QUALITY),
    );
  }
}

export const imageService = new ImageService();
