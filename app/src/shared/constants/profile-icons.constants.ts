import type { IconDrawing } from "../types/icon.types";
import { SMALL } from "./icon-lines.constants";

/**
 * The profile's icons: a 24 × 24 grid, lines 1.7 px wide with round ends and corners; the comments' on the small
 * icons' 20 × 20 grid and lines.
 */
const FINE = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 1.7,
} as const;

const BUBBLE = "M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z";
/** The bubble, broken where the line crossing it goes through. */
const BUBBLE_CROSSED =
  "M7 4h9a1 1 0 0 1 1 1v8a1 1 0 0 1-.3.7M12.5 14H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 .4-.8M2.5 2.5l15 15";

/** The icons of profiles, their comments and search, part of the app's one set (`ICONS`). */
export const PROFILE_ICONS = {
  /** My profile: a person. */
  person: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["circle", { cx: "12", cy: "8", r: "4" }],
      ["path", { d: "M4.5 20.5a7.5 7.5 0 0 1 15 0" }],
    ],
  },
  /** Find someone: a magnifier. */
  search: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["circle", { cx: "11", cy: "11", r: "6.5" }],
      ["path", { d: "m16 16 4.5 4.5" }],
    ],
  },
  /** Copy: two sheets. */
  copy: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["rect", { x: "8.5", y: "8.5", width: "11", height: "11", rx: "2" }],
      ["path", { d: "M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" }],
    ],
  },
  /** Open someone's page: an arrow out of a box. */
  open: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["path", { d: "M13.5 4.5h6v6M19.5 4.5 11 13M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10" }],
    ],
  },
  /** Edit: a pencil. */
  pencil: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [["path", { d: "M15 5.5 18.5 9 9 18.5H5.5V15zm-2 2 3.5 3.5" }]],
  },
  /** Keep what's typed: a tick. */
  check: { viewBox: "0 0 24 24", svg: FINE, parts: [["path", { d: "m5.5 12.5 4 4 9-9" }]] },
  /** Remove for good: a bin. */
  trash: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [["path", { d: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.5 11v5M13.5 11v5" }]],
  },
  /** Previous names: a small arrow down, turned up while open. */
  "chevron-fine": { viewBox: "0 0 24 24", svg: FINE, parts: [["path", { d: "m7 10 5 5 5-5" }]] },
  /** Remove one of a list: a small cross. */
  "close-fine": { viewBox: "0 0 24 24", svg: FINE, parts: [["path", { d: "m7 7 10 10M17 7 7 17" }]] },
  /** Start ordering a list: up and down arrows. */
  reorder: { viewBox: "0 0 24 24", svg: FINE, parts: [["path", { d: "m8 9 4-4 4 4M8 15l4 4 4-4" }]] },
  /** Drag to reorder: six dots. */
  grip: {
    viewBox: "0 0 24 24",
    svg: { fill: "currentColor" },
    parts: [
      ["circle", { cx: "9", cy: "6.5", r: "1.2" }],
      ["circle", { cx: "15", cy: "6.5", r: "1.2" }],
      ["circle", { cx: "9", cy: "12", r: "1.2" }],
      ["circle", { cx: "15", cy: "12", r: "1.2" }],
      ["circle", { cx: "9", cy: "17.5", r: "1.2" }],
      ["circle", { cx: "15", cy: "17.5", r: "1.2" }],
    ],
  },
  /** Add: a plus. */
  plus: { viewBox: "0 0 24 24", svg: FINE, parts: [["path", { d: "M12 5v14M5 12h14" }]] },
  /** A link. */
  link: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      [
        "path",
        { d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" },
      ],
    ],
  },
  /** An image to choose: a picture with a sun and hills. */
  image: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["rect", { x: "3.5", y: "5", width: "17", height: "14", rx: "2" }],
      ["circle", { cx: "9", cy: "10", r: "1.8" }],
      ["path", { d: "m4 17 5-4.5 4 3.5 3-2.5 4 3.5" }],
    ],
  },
  /** Zoom out: a magnifier with a minus. */
  zoomOut: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["circle", { cx: "11", cy: "11", r: "6.5" }],
      ["path", { d: "m16 16 4.5 4.5M8 11h6" }],
    ],
  },
  /** Zoom in: a magnifier with a plus. */
  zoomIn: {
    viewBox: "0 0 24 24",
    svg: FINE,
    parts: [
      ["circle", { cx: "11", cy: "11", r: "6.5" }],
      ["path", { d: "m16 16 4.5 4.5M8 11h6M11 8v6" }],
    ],
  },
  /** A comment: a speech bubble. */
  comment: { parts: [["path", { d: BUBBLE, ...SMALL }]] },
  /** Comments turned off: the speech bubble, crossed, broken where the line goes through it. */
  "comment-off": { parts: [["path", { d: BUBBLE_CROSSED, ...SMALL }]] },
} as const satisfies Record<string, IconDrawing>;
