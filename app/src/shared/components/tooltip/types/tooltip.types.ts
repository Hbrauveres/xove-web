import type { FocusEvent, PointerEvent, ReactElement, Ref, RefObject } from "react";

export type TooltipTrigger = ReactElement<{
  ref?: Ref<HTMLElement>;
  onPointerEnter?: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (e: PointerEvent<HTMLElement>) => void;
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onFocus?: (e: FocusEvent<HTMLElement>) => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  "aria-describedby"?: string | undefined;
  "aria-label"?: string;
}>;

/** Where a tooltip sits: above its control, or beside it (a list's option). */
export type TipSide = "above" | "beside";

/** How it's placed: its side, its gap from the control at 1× (px), and the room's scale (ADR-0132). */
export interface TipOptions {
  side?: TipSide | undefined;
  gap?: number | undefined;
  scale?: number | undefined;
}

/** Where it was placed, and where along that edge its arrow points (px). */
export interface TipPlace {
  left: number;
  top: number;
  at: "above" | "below" | "right" | "left";
  arrow: number;
}

export interface TooltipProps {
  text?: string | undefined;
  children: TooltipTrigger;
  /** Told to keep quiet (a drop-up open over the control). */
  hidden?: boolean | undefined;
  side?: TipSide | undefined;
  /**
   * Only when the control's own text is cut: then it says it whole. A selector narrows it to the text
   * that counts (a row's own name, not the line under it).
   */
  cutOnly?: boolean | string | undefined;
}

export interface TipOptions {
  tip: RefObject<HTMLElement | null>;
  anchor: RefObject<HTMLElement | null>;
  /** Nothing to say, or told to keep quiet: gone. */
  quiet: boolean;
  text: string | undefined;
  side?: TipSide | undefined;
  cutOnly?: boolean | string | undefined;
}
