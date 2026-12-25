import { CARD_WATCH_MS } from "./constants/livekit.constants";
import { behindAfter, cardGaveUp, cardSample } from "./utils/card-health.util";

/** Watches whether the graphics card keeps up with what's captured, once a second. */
export function watchCard(stats: () => Promise<RTCStatsReport | undefined>, onGaveUp: () => void): () => void {
  let behind = 0;
  const timer = window.setInterval(() => {
    void stats().then((report) => {
      if (!report) return;
      behind = behindAfter(behind, cardSample(report.values()));
      if (!cardGaveUp(behind)) return;
      window.clearInterval(timer);
      onGaveUp();
    });
  }, CARD_WATCH_MS);
  return () => window.clearInterval(timer);
}
