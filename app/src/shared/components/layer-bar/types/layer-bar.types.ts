import type { RefObject } from "react";

export interface LayerBarProps {
  /** The heading's id, which names the layer. */
  headingId: string;
  /** The screen's own name (a person's, "Admin"): the layer's name for screen readers. */
  title: string;
  /**
   * What the bar shows instead, when the page already shows the name big ("User profile"): once the page's
   * name has scrolled under the bar, the bar shows the name.
   */
  barTitle?: string | undefined;
  /** The layer's scrolling box: scrolled at all, the bar becomes a slim strip. */
  scroller: RefObject<HTMLElement | null>;
  onBack: () => void;
}

/** What the bar shows: its slim shape once the page has scrolled; the name once the page's name is under it. */
export interface LayerBarState {
  scrolled: boolean;
  named: boolean;
}
