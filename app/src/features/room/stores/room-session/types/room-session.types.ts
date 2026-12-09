import type { ComponentProps, ReactNode } from "react";
import type { DeviceList } from "@services/media-devices-service";
import type { HeaderBell } from "../../../components/header/header-bell";
import type { HeaderMyPictureButton } from "../../../components/header/header-my-picture-button";
import type { AmbilightPrefs } from "@services/preferences-service";
import type { StreamKind } from "@services/xove-api-service";
import type { Friend, Sharer } from "../../../types/room-view.types";
import type { RoomStoreValue } from "./room-store.types";
import type { StagePick } from "../../../types/stage.types";
import type { RoomSeatsState } from "@services/xove-api-service";
import type { PeopleFacts } from "../../../types/people.types";
import type { StreamControls } from "../../../types/stream-controls.types";
import type { SettingsGoTo, SettingsSession } from "../../../types/settings.types";
import type { useSessionCore } from "../hooks/use-session-core.hook";
import type { PersonId } from "../../../types/room.types";
import type { Hearing } from "../../../types/sound.types";
import type { RoomHearing } from "../../../types/room-hearing.types";

/** What the room's page hands the session once I'm in. */
export type RoomSessionProviderProps = {
  room: RoomStoreValue;
  /** The browser's cameras and mics, listed by the page from the waiting room on. */
  devices: DeviceList;
  onSignOut: () => void;
  children: ReactNode;
};

/** The room as its hooks give it: my streams, my voice, the people, the activity, my devices. */
export type SessionCore = ReturnType<typeof useSessionCore>;

/** The settings panel: open or not, and the setting a live button's gesture asked for. */
export type SettingsOpen = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  goTo: SettingsGoTo | undefined;
  goToSetting: (kind: StreamKind) => void;
  /** The request cued in the panel, until a press ends it (naming the request it saw) or it closes. */
  cue: SettingsGoTo | null;
  endCue: (n: number) => void;
};

/** Who I am to the room's menu: an admin or not, and signing out. */
export type Account = { isAdmin: boolean; onSignOut: () => void };

/** The light round the stage, and changing it. */
export type Light = { value: AmbilightPrefs; change: (prefs: AmbilightPrefs) => void };

/** The header's pieces: the activity in the middle, people and my account at the right. */
export type HeaderSession = {
  activity: ComponentProps<typeof HeaderBell>;
  me: ComponentProps<typeof HeaderMyPictureButton>;
};

/** The room's people, for the drawer: who's here and live, on my stage, watching whom, arrivals, the seats. */
export type PeopleSession = PeopleFacts & {
  seats: RoomSeatsState | null;
  /** My voice is being sent: my face turns green. */
  meTalking: boolean;
  /** What I hear from each person (the stage's own), so a face lights only for a voice I hear. */
  hearOf: (id: PersonId) => Hearing;
};

/** What each person shares, by their id. */
export type SharingOf = Record<string, { screen: boolean; camera: boolean }>;

/** The stage: who's live, who's on it, its light, who watches it, and my buttons on it. */
export type StageSession = {
  sharers: Sharer[];
  stage: StagePick;
  ambilight: AmbilightPrefs;
  /** The others in the room, for the empty stage's row. */
  others: Friend[];
  controls: StreamControls;
  /** What I hear from each person, for the stage and the drawer alike. */
  hearing: RoomHearing;
};

/** What the room's areas read: each its own part, shaped as its pieces take it. */
export type RoomSession = {
  header: HeaderSession;
  people: PeopleSession;
  stage: StageSession;
  settings: SettingsSession;
  /** The room's problem, said under the stage (or over the player in fullscreen). */
  error: string | null;
};
