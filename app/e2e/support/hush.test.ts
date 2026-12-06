import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { installHush } from "./hush.ts";

// Stand-ins for the browser's audio classes, which jsdom doesn't have: a param keeps its value, a
// node connects to another. New ones for each test, as the hush patches them.
function audioClasses() {
  class AudioParam {
    defaultValue = 1;
    #v = 1;
    get value() {
      return this.#v;
    }
    set value(v: number) {
      this.#v = v;
    }
    setValueAtTime(v: number, _at: number) {
      this.#v = v;
      return this;
    }
  }
  class AudioNode {
    connect(to: AudioNode) {
      return to;
    }
  }
  class GainNode extends AudioNode {
    gain = new AudioParam();
  }
  class MediaStreamAudioDestinationNode extends AudioNode {}
  class OscillatorNode extends AudioNode {}
  return { AudioParam, AudioNode, GainNode, MediaStreamAudioDestinationNode, OscillatorNode };
}
let audio = audioClasses();

const kept = { ...globalThis };
const hush = (on: boolean) => ((window as { __xoveHush?: boolean }).__xoveHush = on);

beforeEach(() => {
  audio = audioClasses();
  Object.assign(globalThis, audio);
  installHush();
});
afterEach(() => {
  delete (window as { __xoveHush?: boolean }).__xoveHush;
  for (const k of ["AudioParam", "AudioNode", "GainNode", "MediaStreamAudioDestinationNode", "OscillatorNode"])
    Reflect.set(globalThis, k, Reflect.get(kept, k));
});

/** A fake voice, as the harness makes one: a tone through a gain into a stream. */
const voice = () => {
  const gain = new audio.GainNode();
  new audio.OscillatorNode().connect(gain);
  gain.connect(new audio.MediaStreamAudioDestinationNode());
  return gain.gain;
};

describe("installHush", () => {
  it("silences every voice while on, and gives back the loudness last asked when off", () => {
    const a = voice();
    a.value = 0.4;
    hush(true);
    expect(a.value).toBe(0);
    a.setValueAtTime(0.8, 0); // the voice's beat goes on while hushed
    expect(a.value).toBe(0);
    hush(false);
    expect(a.value).toBe(0.8);
  });

  it("leaves a gain into a stream that no tone feeds alone (the app's noise gate)", () => {
    const gate = new audio.GainNode();
    gate.connect(new audio.MediaStreamAudioDestinationNode());
    gate.gain.value = 0.7;
    hush(true);
    expect(gate.gain.value).toBe(0.7);
  });

  it("leaves a gain that feeds no stream alone (the app's own sound)", () => {
    const own = new audio.GainNode();
    own.connect(new audio.AudioNode());
    own.gain.value = 0.5;
    hush(true);
    expect(own.gain.value).toBe(0.5);
  });

  it("silences a voice that starts while the hush is on", () => {
    hush(true);
    const late = voice();
    expect(late.value).toBe(0);
  });
});
