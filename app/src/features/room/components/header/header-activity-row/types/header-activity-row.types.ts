import type { IconName } from "@shared/types/icon.types";

export interface HeaderActivityRowProps {
  /** Who did it, drawn as a capped name; null when there's no one to name ("You joined"). */
  who: string | null;
  /** The rest of the sentence, or all of it. */
  what: string;
  icon: IconName;
  /** About a stream starting or stopping: its icon is the accent's. */
  isStream: boolean;
  /** How long ago, in short. */
  ago: string;
  /** Not seen yet: highlighted. */
  unseen: boolean;
  /** A live stream's start: WATCH, or WATCHING for the one on my stage; null for none. */
  act: "WATCH" | "WATCHING" | null;
  /** Pressing it (watch the stream, open my profile): the row is a button, named `label`. None: plain text. */
  press?: { label: string; onPress: () => void } | undefined;
}
