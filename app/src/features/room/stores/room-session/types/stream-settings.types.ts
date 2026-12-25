import type { Moved } from "@services/livekit-service";
import type { SharingConnection, StreamKind, StreamSettings } from "@services/xove-api-service";

export type StreamSettingsInputs = {
  /** My streams the API lists as live, and the ones this browser sends. */
  live: Record<StreamKind, boolean>;
  publishing: Record<StreamKind, boolean>;
  applySettings: (kind: StreamKind, settings: StreamSettings) => Promise<Moved | undefined>;
  /** Tells the API the stream moved to another track; true when it accepted. */
  register: (kind: StreamKind, connection: SharingConnection, settings: StreamSettings) => Promise<boolean>;
  /** Counts the times the graphics card stopped keeping up. */
  cardGaveUp: number;
  /** Tells the API; true when it accepted. */
  changeAtApi: (kind: StreamKind, settings: StreamSettings) => Promise<boolean>;
};
