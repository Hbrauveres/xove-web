import type { ReactNode } from "react";
import type { EditorPlace } from "../../../types/editor-place.types";
import type { BannerSource } from "@shared/types/banner-look.types";
import type { SaveStep } from "../../../types/banner-draft.types";

export interface ProfileBannerEditorProps {
  /** Where it opens: in Set up your profile's place, or over the profile. */
  place: EditorPlace;
  /** My picture, small, under the banner's edge. */
  face: ReactNode;
  /** My banner as it is: the editor opens on what it shows. */
  source: BannerSource;
  /** Save's calls, made in order; a refusal throws, and the editor stays open saying why. */
  onSave: (steps: SaveStep[]) => Promise<void>;
  /** The banner's picture removed, at once (after asking); the editor stays open. */
  onRemove: () => Promise<void>;
  onClose: () => void;
  /** Its look as it changes: the colours' paint, or null on Image (the step's glow follows it). */
  onLook?: ((paint: string | null) => void) | undefined;
  /** The dice's numbers: the browser's own, or a test's. */
  random?: (() => number) | undefined;
}

/** What the editor's state is made from: its props, but where it opens and the face. */
export type BannerEditorState = Omit<ProfileBannerEditorProps, "place" | "face">;
