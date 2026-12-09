import { rootScale } from "@shared/utils/root-scale.util";
import { NAME_GAP } from "../constants/tooltip.constants";
import type { TipSide } from "../types/tooltip.types";
import { placeTip } from "./place-tip.util";
import { textBox } from "./text-box.util";

/**
 * Moves the tooltip to its control, within the window, and points its arrow. A cut name's sits close
 * above the name itself; beside a list, it keeps clear of the whole option, its arrow still level.
 */
export function placeOn(tip: HTMLElement, control: Element, name: Element | null, side?: TipSide) {
  const on = side !== "beside" && name?.isConnected ? name : null;
  const at = placeTip(
    on ? textBox(on) : control.getBoundingClientRect(),
    { width: tip.offsetWidth, height: tip.offsetHeight },
    window.innerWidth,
    { side, gap: on ? NAME_GAP : undefined, scale: rootScale() },
  );
  tip.style.setProperty("left", `${at.left}px`);
  tip.style.setProperty("top", `${at.top}px`);
  tip.style.setProperty("--arrow", `${at.arrow}px`);
  tip.dataset.at = at.at;
}
