import type { ReactNode, Ref, WheelEventHandler } from "react";

interface Shared {
  /** Its heading, which names it. */
  title: string;
  children: ReactNode;
  /** Escape: the browser's cancel; the holder decides what's left open. In a layer, also the back arrow. */
  onCancel: () => void;
}

/** A window: a question or a small form, centred, its buttons at its foot. */
interface WindowProps extends Shared {
  /** The buttons at its foot, at the right. */
  actions: ReactNode;
  /** The id of the text that describes it, said with its name. */
  describedBy?: string | undefined;
  /** The browser closed it (a second Escape) while it's still wanted: it opens again. */
  keepOpen?: boolean | undefined;
  /** A click outside it, on the dimmed page, asks its holder too, as Escape does (the banner editor's). */
  closeOutside?: boolean | undefined;
  /** Edge to edge at its top, above its heading: what it's about, large (the banner editor's cover). */
  cover?: ReactNode | undefined;
  /** The heading on the cover's bottom-left, over a short fade into the card (an image's editor). */
  titleOnCover?: boolean | undefined;
  /** Its heading centred, under a cover that centres what's on it (a person's picture). */
  centred?: boolean | undefined;
  /** The wheel anywhere on it, the card and its cover alike (an image's editor zooms with it). */
  onWheel?: WheelEventHandler<HTMLDialogElement> | undefined;
  /** sm: a short question or a narrow card (the seat offer); md: a small form (the profile's). */
  size?: "sm" | "md" | undefined;
  barTitle?: never;
  ref?: never;
}

/**
 * layer: a whole screen over the room, the room dimmed behind it; a bar at its top with the back arrow
 * and the screen's title. No buttons at its foot.
 */
interface LayerProps extends Shared {
  size: "layer";
  /** What its bar shows instead of the title, until the page's name scrolls under it ("User profile"). */
  barTitle?: string | undefined;
  actions?: never;
  describedBy?: never;
  keepOpen?: never;
  cover?: never;
  titleOnCover?: never;
  centred?: never;
  closeOutside?: never;
  onWheel?: never;
  /** Where the dialog's own element is, to move it (the grow from a popup). */
  ref?: Ref<HTMLDialogElement> | undefined;
}

/**
 * card: a whole card of its own (an image's editor), centred over the dimmed page; the window draws nothing round it,
 * and its title names it without a heading of its own (the card has one).
 */
interface CardProps extends Shared {
  size: "card";
  /** A click outside the card asks its holder too, as Escape does. */
  closeOutside?: boolean | undefined;
  /** The wheel anywhere on it (an image's editor zooms with it). */
  onWheel?: WheelEventHandler<HTMLDialogElement> | undefined;
  actions?: never;
  describedBy?: never;
  keepOpen?: never;
  cover?: never;
  titleOnCover?: never;
  centred?: never;
  barTitle?: never;
  ref?: never;
}

export type ModalProps = WindowProps | LayerProps | CardProps;
