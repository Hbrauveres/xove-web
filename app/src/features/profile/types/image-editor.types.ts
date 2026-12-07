import type { ImageCrop, RecentImage } from "@services/xove-api-service";
import type { useImageEditor } from "../hooks/use-image-editor.hook";
import type { CropView } from "./crop.types";

/** What Save sends for an image: a new photo with its crop, or a new crop of one of my originals. */
export type ImageSave =
  { kind: "upload"; file: Blob; crop: ImageCrop } | { kind: "crop"; original: string; crop: ImageCrop };

/** Where the photo in an editor came from: a file just chosen, or one of my originals. */
type PhotoSource = { file: File } | { original: RecentImage };

/** The photo in an editor: the image, where it opens, and where it came from. */
export type EditorPhoto = { image: ImageBitmap; start: CropView; from: PhotoSource };

/** An image editor's state and acts, as its hook gives them. */
export type ImageEditor = ReturnType<typeof useImageEditor>;
