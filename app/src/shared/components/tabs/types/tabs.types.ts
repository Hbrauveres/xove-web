import type { ReactNode } from "react";
import type { TabItem } from "@shared/types/tab-item.types";

export interface TabsProps<K extends string> {
  tabs: TabItem<K>[];
  /** The chosen tab (a usable one). */
  chosen: K;
  onChoose: (key: K) => void;
  /** What a usable tab holds. Every panel is drawn in one cell, the hidden ones invisible. */
  panel: (key: K) => ReactNode;
  /** Its holder has just opened: the chosen tab takes the focus. */
  focused?: boolean | undefined;
  /** The tablist's place in its holder. */
  className?: string | undefined;
  /** The panels' holder: where they scroll, which is the holder's choice. */
  panelsClassName?: string | undefined;
  /** Each panel's own layout. */
  panelClassName?: string | undefined;
  /**
   * same (the default): every panel in one cell, the box as tall as the tallest, so switching never moves what's
   * under it; each: each panel its own height, switched in four steps (out, swap, the height glides, in).
   */
  fit?: "same" | "each" | undefined;
  /**
   * icons (the default): icons over words in equal columns, a red marker; words: words alone, underlined in white;
   * pill: words in a rounded track, the chosen one filled (a drawer's header).
   */
  look?: "icons" | "words" | "pill" | undefined;
  /** The panels scroll with the app's slim scrollbar. */
  slimScroll?: boolean | undefined;
}
