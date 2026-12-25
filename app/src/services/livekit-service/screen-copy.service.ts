import type { RemoteParticipant } from "livekit-client";
import { CARD_WATCH_MS, RETRY_HIGH_MS } from "./constants/livekit.constants";
import type { CopyState, ShownCopy } from "./types/livekit.types";
import { frozeTooMuch, frozenSeconds, withReading } from "./utils/copy-choice.util";
import { cardTracksOf } from "./utils/screen-publications.util";

/**
 * Which of a card share's two tracks I watch: the small one, unless it's on my big player and my
 * connection keeps up with the big one. The other one isn't downloaded.
 */
export class ScreenCopyService {
  private readonly states = new Map<string, CopyState>();
  private readonly changed: (p: RemoteParticipant) => void;

  constructor(changed: (p: RemoteParticipant) => void) {
    this.changed = changed;
  }

  /** The track to show for them, and how the page says it's on the big player. */
  read(p: RemoteParticipant): ShownCopy | null {
    const tracks = cardTracksOf(p);
    if (!tracks) {
      this.forget(p.identity);
      return null;
    }
    const state = this.stateOf(p);
    const wanted = state.big && state.retry === undefined ? tracks.high : tracks.low;
    const other = wanted === tracks.high ? tracks.low : tracks.high;
    // Only one is downloaded. Until the wanted one arrives, the other shows.
    if (!wanted.isDesired) wanted.setSubscribed(true);
    if (wanted.track && other.isDesired) other.setSubscribed(false);
    const publication = wanted.track ? wanted : other;
    return { publication, showBig: state.showBig };
  }

  forget(identity: string) {
    const state = this.states.get(identity);
    if (!state) return;
    window.clearInterval(state.watch);
    window.clearTimeout(state.retry);
    this.states.delete(identity);
  }

  close() {
    for (const identity of [...this.states.keys()]) this.forget(identity);
  }

  private stateOf(p: RemoteParticipant): CopyState {
    const known = this.states.get(p.identity);
    if (known) return known;
    const state: CopyState = { big: false, showBig: (big) => this.show(p, state, big) };
    this.states.set(p.identity, state);
    return state;
  }

  private show(p: RemoteParticipant, state: CopyState, big: boolean) {
    if (this.states.get(p.identity) !== state || state.big === big) return;
    state.big = big;
    window.clearInterval(state.watch);
    if (big) this.watch(p, state);
    this.changed(p);
  }

  /** While it's big: too much freezing moves to the small track, for a while. */
  private watch(p: RemoteParticipant, state: CopyState) {
    let readings: number[] = [];
    state.watch = window.setInterval(() => {
      const track = cardTracksOf(p)?.high.track;
      if (state.retry !== undefined || !track) return;
      void track.getRTCStatsReport().then((report) => {
        if (!report || state.retry !== undefined) return;
        readings = withReading(readings, frozenSeconds(report.values()));
        if (!frozeTooMuch(readings)) return;
        readings = [];
        state.retry = window.setTimeout(() => {
          state.retry = undefined;
          this.changed(p);
        }, RETRY_HIGH_MS);
        this.changed(p);
      });
    }, CARD_WATCH_MS);
  }
}
