// Records elements on every animation frame by their CSS selector, found again on each frame: what
// appears or leaves during the motion (a drawer mounted on its click, a card replacing a row) is seen.
import type { Page } from "@playwright/test";

/**
 * One element on one frame: its box (null when it isn't there), its opacity reaching the screen, its own
 * background, its phase (data-phase), and the properties it's in a transition of (seen even when a busy machine
 * skips frames).
 */
interface LiveSeen {
  box: { x: number; y: number; w: number; h: number } | null;
  opacity: number;
  background: string;
  phase: string;
  gliding: string[];
}

/** Every element on one frame, by name, with the frame's time in ms. */
export interface LiveFrame {
  t: number;
  seen: Record<string, LiveSeen>;
}

/** Starts recording; the returned function stops it and hands back the frames. */
export async function trackLive(page: Page, selectors: Record<string, string>): Promise<() => Promise<LiveFrame[]>> {
  await page.evaluate((selectors) => {
    const look = (el: Element | null) => {
      if (!el) return { box: null, opacity: 0, background: "", phase: "", gliding: [] as string[] };
      let opacity = 1;
      for (let e: Element | null = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
      const r = el.getBoundingClientRect();
      return {
        box: { x: r.x, y: r.y, w: r.width, h: r.height },
        opacity,
        background: getComputedStyle(el).backgroundColor,
        phase: (el as HTMLElement).dataset.phase ?? "",
        gliding: el.getAnimations().flatMap((a) => (a instanceof CSSTransition ? [a.transitionProperty] : [])),
      };
    };
    const record = { frames: [] as unknown[], on: true };
    (window as unknown as { __live: typeof record }).__live = record;
    const loop = (t: number) => {
      if (!record.on) return;
      const seen = Object.fromEntries(Object.entries(selectors).map(([n, s]) => [n, look(document.querySelector(s))]));
      record.frames.push({ t, seen });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }, selectors);
  return () =>
    page.evaluate(() => {
      const record = (window as unknown as { __live: { frames: LiveFrame[]; on: boolean } }).__live;
      record.on = false;
      return record.frames;
    });
}
