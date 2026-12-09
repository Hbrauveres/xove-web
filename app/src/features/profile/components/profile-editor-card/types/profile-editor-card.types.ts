import type { ReactNode, WheelEventHandler } from "react";

/** Where an editor's card is: in Set up your profile's place, or over the profile, the page dimmed behind it. */
export type EditorPlace = "step" | "dialog";

export type ProfileEditorCardProps = {
  /** Its title, which names it: "Your picture", "Your banner". */
  title: string;
  place: EditorPlace;
  /** Edge to edge at its top: the banner (the picture's editor shows the person's own; the banner's editor is it). */
  top: ReactNode;
  /** Under the top, over its edge: the picture. */
  face?: ReactNode;
  /** The tools under the title. */
  children: ReactNode;
  /** Its bottom row. */
  actions: ReactNode;
  /** Escape, or a click outside it over the profile. */
  onCancel: () => void;
  /** The wheel anywhere on it (zooms a photo). */
  onWheel?: WheelEventHandler<HTMLElement> | undefined;
};
