/**
 * The browser's BroadcastChannel, for the tests: a message reaches every other open channel of the
 * same name at once, within one test; `resetFakeBroadcastChannels` closes them all after each test,
 * so nothing one test sends reaches the next.
 */
export class FakeBroadcastChannel {
  readonly name: string;
  onmessage: ((event: MessageEvent<unknown>) => void) | null = null;

  constructor(name: string) {
    this.name = name;
    channels.add(this);
  }

  postMessage(data: unknown): void {
    for (const other of [...channels])
      if (other !== this && other.name === this.name) other.onmessage?.(new MessageEvent("message", { data }));
  }

  close(): void {
    channels.delete(this);
  }
}

const channels = new Set<FakeBroadcastChannel>();

export function resetFakeBroadcastChannels(): void {
  channels.clear();
}
