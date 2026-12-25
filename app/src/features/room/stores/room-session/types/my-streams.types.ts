import type { FrameRate, StreamKind, StreamMode, StreamSettings } from "@services/xove-api-service";
import type { LiveKitAdapter, Capture } from "@services/livekit-service";
import type { RoomStore } from "../../room-store";
import type { MyStreamStep } from "../../../types/room.types";
import type { SettingsQueue } from "../../../../../services/settings-queue-service";

export type MyStreamsInputs = {
  store: RoomStore;
  video: Pick<LiveKitAdapter, "publishCapture" | "stop">;
  capture: (kind: StreamKind, mode: StreamMode, fps?: FrameRate) => Promise<Capture | null>;
  prefs: Record<StreamKind, StreamSettings>;
  queue: SettingsQueue;
  /** The camera's preview, to send as is. */
  takePreview: () => Capture | null;
  mine: Record<StreamKind, MyStreamStep>;
};
