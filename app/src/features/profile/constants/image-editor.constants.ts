import type { ImageKind } from "@services/xove-api-service";

/** An image editor's words, for the picture and for the banner. */
export const EDITOR_WORDS: Record<
  ImageKind,
  {
    title: string;
    photo: string;
    change: string;
    remove: string;
    question: string;
    choose: string;
    chooser: string;
    add: string;
    use: string;
    forget: string;
  }
> = {
  picture: {
    title: "Your picture",
    photo: "Your picture: drag to move",
    change: "Change",
    remove: "Remove your picture",
    question: "Remove your picture?",
    choose: "Choose a picture",
    chooser: "Choose a picture file",
    add: "Add a new picture",
    use: "Use this picture",
    forget: "Forget this picture",
  },
  banner: {
    title: "Your banner",
    photo: "Your banner: drag to move",
    change: "Change",
    remove: "Remove your banner",
    question: "Remove your banner?",
    choose: "Choose a banner",
    chooser: "Choose a banner file",
    add: "Add a new banner",
    use: "Use this banner",
    forget: "Forget this banner",
  },
};

/** The words both editors share. */
export const EDITOR_COPY = {
  hint: "Click and drag to adjust",
  recent: "Recent",
  cancel: "Cancel",
  save: "Save",
  saving: "Saving…",
} as const;

/** The + in Recent, in px: small in its circle or its strip. */
export const ADD_ICON = 16;

/** The icons in an editor's bottom row (Change's picture, the trash), in px. */
export const ACTION_ICON = 17;

/** The picture editor's round crop, in px, and its dark edge (`--editor-crop`, `--editor-crop-edge`). */
const EDITOR_CROP = 140;
const EDITOR_CROP_EDGE = 4;
/** My initial in an editor's round crop, with no picture: the crop's inside, so its edge is even all round. */
export const EDITOR_FACE = EDITOR_CROP - EDITOR_CROP_EDGE - EDITOR_CROP_EDGE;
/** My picture under the banner editor's banner, small. */
export const EDITOR_SMALL_FACE = 56;
