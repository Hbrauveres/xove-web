import type { ImageCrop, ImageKind } from "../types/profile.types";

/** An image's upload as a form: the file (named for its kind; the API reads what it is from its bytes) and the crop. */
export function imageForm(kind: ImageKind, image: Blob, crop?: ImageCrop): FormData {
  const form = new FormData();
  form.append("file", image, kind);
  if (crop) {
    form.append("x", String(Math.round(crop.x)));
    form.append("y", String(Math.round(crop.y)));
    form.append("w", String(Math.round(crop.w)));
    form.append("h", String(Math.round(crop.h)));
  }
  return form;
}
