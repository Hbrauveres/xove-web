import { CROP_SIZE } from "../../../constants/crop.constants";

/** The cover's crop: its words, and its drawing at the API's exact size. */
export const BANNER_CROP_COPY = {
  label: "Drag to place the image, or use the arrow keys",
  hint: "Drag to place it",
} as const;
export const BANNER_CROP_SIZE = CROP_SIZE.banner;
