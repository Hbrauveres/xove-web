// The voices hushed while a record is taken (still-moment.ts), on any version of the harness: every
// fake voice is a tone through a gain into a stream, so those gains are held at 0 while `__xoveHush`
// is on, and given back the loudness last asked of them when it's off. The app's own gains are left alone.

/** Installs the switch on the page. Self-contained: it's sent to the page as an init script. */
export function installHush(): void {
  const value = Object.getOwnPropertyDescriptor(AudioParam.prototype, "value");
  if (!value?.get || !value.set) return;
  const write = value.set;
  const voices = new Set<AudioParam>();
  const asked = new WeakMap<AudioParam, number>();
  let hushed = false;
  // A fake voice is a tone through a gain into a stream: only a gain with both ends so is one (the
  // app's own gains, its noise gate's, aren't fed by a tone).
  const fedByTone = new WeakSet<GainNode>();
  const feedsStream = new WeakSet<GainNode>();
  const mark = (gain: GainNode) => {
    if (!fedByTone.has(gain) || !feedsStream.has(gain) || voices.has(gain.gain)) return;
    voices.add(gain.gain);
    if (hushed) write.call(gain.gain, 0);
  };
  const connect = AudioNode.prototype.connect as (this: AudioNode, ...args: unknown[]) => unknown;
  AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
    const to = args[0];
    if (this instanceof OscillatorNode && to instanceof GainNode) {
      fedByTone.add(to);
      mark(to);
    }
    if (this instanceof GainNode && to instanceof MediaStreamAudioDestinationNode) {
      feedsStream.add(this);
      mark(this);
    }
    return connect.apply(this, args);
  } as typeof AudioNode.prototype.connect;
  Object.defineProperty(AudioParam.prototype, "value", {
    ...value,
    set(this: AudioParam, v: number) {
      asked.set(this, v);
      write.call(this, hushed && voices.has(this) ? 0 : v);
    },
  });
  const setValueAtTime = AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime = function (this: AudioParam, v: number, at: number) {
    asked.set(this, v);
    return setValueAtTime.call(this, hushed && voices.has(this) ? 0 : v, at);
  };
  Object.defineProperty(window, "__xoveHush", {
    configurable: true,
    get: () => hushed,
    set: (on: boolean) => {
      hushed = on;
      for (const p of voices) write.call(p, on ? 0 : (asked.get(p) ?? p.defaultValue));
    },
  });
}
