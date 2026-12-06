import type { AudioProcessorOptions, Track, TrackProcessor } from "livekit-client";
import {
  gateStep,
  levelOf,
  ANALYSER_SIZE,
  ATTACK_TIME_CONSTANT,
  GATE_CLOSED,
  RELEASE_TIME_CONSTANT,
  TICK_MS,
} from "@services/media-devices-service";

/**
 * The voice's noise gate as LiveKit's audio processor: sound under the sharer's sensitivity line
 * isn't sent. The microphone goes through a gain that the gate opens and closes, read from an
 * analyser every tick; it fades so the ends of words aren't chopped. Web Audio only.
 */
export class NoiseGate implements TrackProcessor<Track.Kind.Audio, AudioProcessorOptions> {
  name = "xove-noise-gate";
  processedTrack?: MediaStreamTrack;
  /** The microphone itself, before the gate: what the level meter reads. */
  input?: MediaStreamTrack;
  /** Told each time it opens or closes: my voice being sent, or not. */
  onOpen?: (open: boolean) => void;
  private line: number;
  private stop?: () => void;
  /** Whether it was last told open: a restart (another mic, other processing) starts it closed. */
  private open = false;

  constructor(line: number) {
    this.line = line;
  }

  /** Moves the line, live. */
  setLine(line: number) {
    this.line = line;
  }

  async init({ track, audioContext }: AudioProcessorOptions) {
    this.input = track;
    const source = audioContext.createMediaStreamSource(new MediaStream([track]));
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = ANALYSER_SIZE;
    const gain = audioContext.createGain();
    const out = audioContext.createMediaStreamDestination();
    source.connect(analyser);
    source.connect(gain).connect(out);
    gain.gain.value = 0;
    const samples = new Float32Array(analyser.fftSize);
    let state = GATE_CLOSED;
    // The hold counts the time that went by, not the ticks: a busy page's ticks come late and few.
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const was = state.open;
      const now = performance.now();
      state = gateStep(state, levelOf(samples), this.line, now - lastTick);
      lastTick = now;
      if (state.open !== was) {
        this.open = state.open;
        this.onOpen?.(state.open);
        gain.gain.setTargetAtTime(
          state.open ? 1 : 0,
          audioContext.currentTime,
          state.open ? ATTACK_TIME_CONSTANT : RELEASE_TIME_CONSTANT,
        );
      }
    }, TICK_MS);
    const [processed] = out.stream.getAudioTracks();
    if (processed) this.processedTrack = processed;
    this.stop = () => {
      window.clearInterval(timer);
      source.disconnect();
      gain.disconnect();
    };
  }

  async restart(opts: AudioProcessorOptions) {
    await this.destroy();
    await this.init(opts);
  }

  async destroy() {
    this.stop?.();
    delete this.stop;
    if (this.open) {
      this.open = false;
      this.onOpen?.(false);
    }
    this.processedTrack?.stop();
    delete this.processedTrack;
  }
}
