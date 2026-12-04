import type { AmbilightPrefs } from "@services/preferences-service";
import type { ConnectionState } from "@services/livekit-service";
import type { Friend } from "./room-view.types";

/**
 * What my menu shows and does, given by the room; my picture button passes it on. A screen opened
 * alone has no connection and no ambilight: both are the room's.
 */
export interface MyMenuData {
  me: Friend;
  isAdmin: boolean;
  connection?: ConnectionState | undefined;
  ambilight?: AmbilightPrefs | undefined;
  onAmbilightChange?: ((prefs: AmbilightPrefs) => void) | undefined;
  onSignOut: () => void;
}
