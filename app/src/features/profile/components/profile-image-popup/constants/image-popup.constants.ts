import type { ImageKind } from "@services/xove-api-service";

/** The popup's words, for the picture and for the banner. */
export const IMAGE_WORDS: Record<
  ImageKind,
  { title: string; choose: string; chooser: string; remove: string; question: string; note: string }
> = {
  picture: {
    title: "Your picture",
    choose: "Choose a new picture",
    chooser: "Choose a picture",
    remove: "Remove picture",
    question: "Remove your picture?",
    note: "Your initial shows instead. You can add a new one any time.",
  },
  banner: {
    title: "Your banner",
    choose: "Choose a new banner",
    chooser: "Choose a banner",
    remove: "Remove banner",
    question: "Remove your banner?",
    note: "Your own colours show instead. You can add a new one any time.",
  },
};
