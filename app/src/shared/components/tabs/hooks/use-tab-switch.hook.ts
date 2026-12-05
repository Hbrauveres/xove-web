import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { TAB_SWITCH } from "../constants/tabs.constants";
import type { TabSwitch } from "../types/tab-switch.types";
import { nextSwitch } from "../utils/next-switch.util";

/**
 * A switch between panels of their own height, in four steps: the old panel fades out, the panel swaps, the
 * holder's height glides to the new one, the new panel fades in. Another tab chosen mid-switch carries on from
 * what's on screen. Instant with reduced motion, and when the panels share one height (`on` false).
 */
export function useTabSwitch<K extends string>(
  chosen: K,
  holder: RefObject<HTMLElement | null>,
  on: boolean,
): TabSwitch<K> {
  const [asked, setAsked] = useState(chosen);
  const [state, setState] = useState<TabSwitch<K>>({ shown: chosen, phase: "idle" });
  const from = useRef<number | null>(null);
  // React's "adjust state when a prop changes" (ADR-0128): once per new input, guarded by the one last seen.
  if (chosen !== asked) {
    setAsked(chosen);
    setState(nextSwitch(state, chosen, on && !reducedMotion()));
  }

  // Faded out: note the height on screen, then swap.
  useEffect(() => {
    if (state.phase !== "out") return;
    const timer = setTimeout(() => {
      from.current = holder.current?.offsetHeight ?? null;
      setState({ shown: asked, phase: "glide" });
    }, TAB_SWITCH.out);
    return () => clearTimeout(timer);
  }, [state.phase, asked, holder]);

  // Swapped: from the old height, glide to the new panel's, then fade in.
  useLayoutEffect(() => {
    const el = holder.current;
    if (state.phase !== "glide" || !el) return;
    const panel = el.firstElementChild;
    el.style.setProperty("height", `${from.current ?? el.offsetHeight}px`);
    void el.offsetHeight;
    el.style.setProperty("height", `${panel instanceof HTMLElement ? panel.offsetHeight : 0}px`);
    const timer = setTimeout(() => {
      el.style.removeProperty("height");
      setState({ shown: state.shown, phase: "in" });
    }, TAB_SWITCH.glide);
    return () => clearTimeout(timer);
  }, [state.phase, state.shown, holder]);

  // Faded in: still again.
  useEffect(() => {
    if (state.phase !== "in") return;
    const timer = setTimeout(() => setState({ shown: state.shown, phase: "idle" }), TAB_SWITCH.in);
    return () => clearTimeout(timer);
  }, [state.phase, state.shown]);

  return state;
}
