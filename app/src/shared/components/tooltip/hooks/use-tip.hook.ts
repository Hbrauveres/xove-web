import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TIP_REST_MS } from "@shared/constants/floating.constants";
import { floatingStore, useFloating } from "@shared/stores/floating-store";
import type { TipOptions } from "../types/tooltip.types";
import { NAME_GAP } from "../constants/tooltip.constants";
import { placeTip } from "../utils/place-tip.util";
import { cutText } from "../utils/text-cut.util";
import { textBox } from "../utils/text-box.util";

/** Whether a tooltip shows, where, and what makes it go: one floating thing among the others. */
export function useTip({ tip, anchor, quiet, text, side, cutOnly = false }: TipOptions) {
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  // Hidden after showing: the next one along the row shows at once for a moment. Warmed as it hides,
  // not after its render: the pointer may reach the next one in the same move that left this one.
  const wasShown = useRef(false);
  const cool = useCallback(() => {
    if (wasShown.current) floatingStore.warmUp();
    wasShown.current = false;
  }, []);
  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    cool();
    setShown(false);
  }, [cool]);
  // Said only when it adds something: a cut name, whole, sitting on that name.
  const cut = useRef<Element | null>(null);
  const show = useCallback(() => {
    cut.current = cutOnly ? cutText(anchor.current, typeof cutOnly === "string" ? cutOnly : undefined) : null;
    if (!cutOnly || cut.current) setShown(true);
  }, [cutOnly, anchor]);
  const rest = useCallback(() => {
    window.clearTimeout(timer.current);
    if (floatingStore.isWarm()) show();
    else timer.current = window.setTimeout(show, TIP_REST_MS);
  }, [show]);
  useFloating({ open: shown, kind: "tooltip", close: hide, area: () => tip.current, anchor: () => anchor.current });
  // Hidden another way (told to keep quiet): warmed once it has.
  useEffect(() => {
    if (shown) wasShown.current = true;
    else cool();
  }, [shown, cool]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (quiet && shown) setShown(false);

  // By its control on every frame while shown: a control that moves (into fullscreen, a row
  // re-centring) takes its tooltip with it. A cut name's sits close above the name, pointing at it.
  useLayoutEffect(() => {
    if (!shown) return;
    let frame = 0;
    const place = () => {
      const el = tip.current;
      const control = anchor.current;
      if (!el || !control) return;
      // Beside a list, it keeps clear of the whole option, its arrow still level with the name.
      const name = side !== "beside" && cut.current?.isConnected ? cut.current : null;
      const at = placeTip(
        name ? textBox(name) : control.getBoundingClientRect(),
        { width: el.offsetWidth, height: el.offsetHeight },
        window.innerWidth,
        side,
        name ? NAME_GAP : undefined,
      );
      el.style.setProperty("left", `${at.left}px`);
      el.style.setProperty("top", `${at.top}px`);
      el.style.setProperty("--arrow", `${at.arrow}px`);
      el.dataset.at = at.at;
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [shown, text, tip, anchor, side]);
  // Scrolling moves the control away: the tooltip goes.
  useEffect(() => {
    if (!shown) return;
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [shown, hide]);

  return { shown, show, hide, rest };
}
