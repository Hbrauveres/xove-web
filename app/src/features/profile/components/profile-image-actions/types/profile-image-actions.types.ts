import type { ImageKind } from "@services/xove-api-service";

export interface ProfileImageActionsProps {
  kind: ImageKind;
  /** Change: a new one, from a file; left out where there's no image (the banner's Colours). */
  onChange?: (() => void) | undefined;
  /** The trash; with nothing to remove, left out. */
  onRemove?: (() => void) | undefined;
  onCancel: () => void;
  onSave: () => void;
  /** Something changed: Save can be used. */
  canSave: boolean;
  busy: boolean;
}
