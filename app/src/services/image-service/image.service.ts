import { IMAGE_REFUSED, JPEG_QUALITY } from "./constants/image.constants";
import type { CropRect, PixelSize } from "./types/image.types";
import { allOpaque } from "./utils/all-opaque.util";
import { usableFile } from "./utils/usable-file.util";

/** A file that can't be used, said in words for the person. */
export class ImageRefused extends Error {
  constructor() {
    super(IMAGE_REFUSED);
  }
}

/**
 * Pictures and banners, chosen and cropped in the browser: it opens the file (any format it
 * decodes, so the API only ever gets a PNG or a JPEG) and draws the kept part at its exact size.
 * `imageService` is the one instance.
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
