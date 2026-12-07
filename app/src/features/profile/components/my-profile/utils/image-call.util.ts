import { api, type ImageKind } from "@services/xove-api-service";
import type { ImageSave } from "../../../types/image-editor.types";
import type { ProfileCall } from "../../../types/my-profile.types";

/** An image editor's Save as a call to the API: a new photo with its crop, or a new crop of an original. */
export function imageCall(kind: ImageKind, save: ImageSave): ProfileCall {
  if (save.kind === "upload") return () => api.myProfile.uploadImage(kind, save.file, save.crop);
  return () => api.myProfile.cropImage(kind, save.original, save.crop);
}
