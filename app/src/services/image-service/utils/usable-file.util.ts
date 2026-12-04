import { IMAGE_MAX_BYTES, IMAGE_TYPES } from "../constants/image.constants";

/** Whether a chosen file may be opened: a PNG, JPEG or WebP, up to 5 MB. */
export const usableFile = (file: File): boolean => IMAGE_TYPES.includes(file.type) && file.size <= IMAGE_MAX_BYTES;
