import type { ReactNode } from "react";
import type { EditorPlace } from "../../profile-editor-card";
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
  /** The dice's numbers: the browser's own, or a test's. */
  random?: (() => number) | undefined;
}
