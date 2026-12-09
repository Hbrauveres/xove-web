import { FADE_GAP, FADE_LATE, FADE_MIDDLE, FADE_PX } from "../constants/picker.constants";

/** Whether an element is under the list, or under the fade just below it (the fade at 1×, grown by `scale`). */
export function isUnderList(box: DOMRect, list: DOMRect, scale = 1) {
  const horizontally = box.right > list.left && box.left < list.right;
  return horizontally && box.bottom > list.top && box.top < list.bottom + (FADE_GAP + FADE_PX) * scale;
}

/** Hides what's right behind the list; what's just under it comes back over the fade (grown by `scale`). */
export function listMask(box: DOMRect, list: DOMRect, scale = 1) {
  const fade = FADE_PX * scale;
  const top = list.top - box.top;
  const bottom = list.bottom - box.top + FADE_GAP * scale;
  const stops = [
    `#000 ${top}px`,
    `transparent ${top}px`,
    `transparent ${bottom}px`,
    `rgba(0, 0, 0, 0.08) ${bottom + fade * FADE_MIDDLE}px`,
    `rgba(0, 0, 0, 0.35) ${bottom + fade * FADE_LATE}px`,
    `#000 ${bottom + fade}px`,
  ];
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
}
