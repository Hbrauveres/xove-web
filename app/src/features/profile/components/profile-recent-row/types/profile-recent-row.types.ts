import type { ImageKind, RecentImage } from "@services/xove-api-service";

export interface ProfileRecentRowProps {
  kind: ImageKind;
  /** Newest first; the one in use marked. */
  list: RecentImage[];
  /** The one in the editor now, if it's one of these. */
  shown: string | null;
  /** + : a new one, from a file. */
  onAdd: () => void;
  onPick: (image: RecentImage) => void;
  onForget: (code: string) => void;
}
