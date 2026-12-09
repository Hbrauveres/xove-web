import type { StreamKind } from "@services/xove-api-service";
import type { ActivityEvent, Friend } from "../../../../types/room-view.types";
import type { OnStage } from "../../../../types/watch-report.types";

export interface HeaderActivityListProps {
  /** Oldest first, as the room keeps them; shown newest first. */
  events: ActivityEvent[];
  people: Friend[];
  meId: string;
  /** The events not seen yet: highlighted. */
  unseen: ReadonlySet<string>;
  /** Whether that person's stream is still live. */
  isLive: (personId: string, kind: StreamKind) => boolean;
  /** What's on my stage. */
  watching: OnStage;
  onWatch: (personId: string, kind: StreamKind) => void;
  /** A comment's notice was pressed: my profile opens. */
  onOpenMyProfile: () => void;
}

/** What a row needs to know about the room. */
export interface ActivityRowContext {
  nameOf: (id: string) => string;
  meId: string;
  isLive: (personId: string, kind: StreamKind) => boolean;
  watching: OnStage;
}

/** What one event's row shows. */
export interface ActivityRow {
  /** The whole sentence, as its button says it. */
  text: string;
  /** Who did it, drawn as a capped name ("You" for me); null for a reconnection. */
  who: string | null;
  /** Whose face the row shows: who did it, me included; null for a reconnection. */
  personId: string | null;
  /** The rest of the sentence ("started sharing"), or all of it when there's no one to name. */
  what: string;
  /** The stream it's about ("screen" for the people events, which have none). */
  kind: StreamKind;
  /** A live stream's start: a button that puts it on the stage. */
  watchable: boolean;
  /** That stream is on my stage now. */
  watched: boolean;
  /** A comment on my profile: a button that opens it. */
  opensProfile: boolean;
}
