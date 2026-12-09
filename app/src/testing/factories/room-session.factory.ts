import { vi } from "vitest";
import type { RoomSession } from "@features/room/stores/room-session";
import type { StagePick } from "@features/room/types/stage.types";
import type { Friend } from "@features/room/types/room-view.types";
import { aRoomHearing } from "./room-hearing.factory";
import { aStreamControls } from "./stream-controls.factory";

/** Nobody on the stage, each action a spy. */
export function aStagePick(over: Partial<StagePick> = {}): StagePick {
  return {
    big: null,
    mainKind: null,
    playing: false,
    swappedFor: {},
    pick: vi.fn(),
    toggleSwap: vi.fn(),
    ...over,
  } as StagePick;
}

/** A session for one area: me alone in a quiet room, every action a spy; each part laid over. */
export function aRoomSession(over: { [K in keyof RoomSession]?: Partial<RoomSession[K]> } = {}): RoomSession {
  const ME: Friend = { id: "me-1", name: "Henrique", hue: 210, online: true };
  return {
    header: {
      activity: {
        events: [],
        people: [ME],
        meId: ME.id,
        connection: "connected",
        isLive: () => false,
        watching: null,
        onWatch: vi.fn(),
      },
      me: {
        me: ME,
        isAdmin: false,
        connection: "connected",
        ambilight: { on: true, brightness: 0.9 },
        onAmbilightChange: vi.fn(),
        onSignOut: vi.fn(),
      },
      ...over.header,
    },
    people: {
      people: [ME],
      meId: ME.id,
      sharers: [],
      stageId: null,
      watchingOf: {},
      arrivedAt: {},
      seats: null,
      meTalking: false,
      hearOf: aRoomHearing().hearOf,
      ...over.people,
    },
    stage: {
      sharers: [],
      stage: aStagePick(),
      ambilight: { on: true, brightness: 0.9 },
      others: [],
      controls: aStreamControls(),
      hearing: aRoomHearing(),
      ...over.stage,
    },
    settings: {
      open: false,
      onClose: vi.fn(),
      screenTab: true,
      mine: { screen: false, camera: false },
      prefs: { screen: { quality: "1080p", mode: "sharp" }, camera: { quality: "720p", mode: "smooth" } },
      onPrefsChange: vi.fn(),
      onChangeWindow: vi.fn(),
      cameras: [],
      cameraId: null,
      onPickCamera: vi.fn(),
      onPreviewCamera: vi.fn(),
      ...over.settings,
    },
    error: null,
    ...(over.error !== undefined ? { error: over.error as string | null } : {}),
  };
}
