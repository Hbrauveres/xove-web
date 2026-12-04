/**
 * The browser's EventSource, for the tests: nothing goes on the network. The fake API (or a test)
 * sends events into every open stream, and can make one drop or be refused.
 */
export class FakeEventSource extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;

  readonly url: string;
  readyState = FakeEventSource.OPEN;
  onerror: ((event: Event) => void) | null = null;

  constructor(url: string) {
    super();
    this.url = url;
    sources.push(this);
    opened?.(this);
  }

  close(): void {
    this.readyState = FakeEventSource.CLOSED;
  }

  /** The API sends this event on this stream. */
  send(type: string, data: unknown): void {
    if (this.readyState !== FakeEventSource.OPEN) return;
    this.dispatchEvent(new MessageEvent(type, { data: JSON.stringify(data) }));
  }

  /** The connection drops: the browser tries again by itself (still connecting). */
  drop(): void {
    this.readyState = FakeEventSource.CONNECTING;
    this.onerror?.(new Event("error"));
  }

  /** The API refuses it (a 429, a 401, away for a deploy): the browser gives up. */
  refuse(): void {
    this.readyState = FakeEventSource.CLOSED;
    this.onerror?.(new Event("error"));
  }
}

let sources: FakeEventSource[] = [];
let opened: ((source: FakeEventSource) => void) | null = null;

/** Every stream opened in this test, oldest first. */
export const eventSources = () => sources;

/** The streams still open. */
export const openEventSources = () => sources.filter((s) => s.readyState === FakeEventSource.OPEN);

/** Sends an event on every open stream, as the API does to everyone who may hear it. */
export function sendEvent(type: string, data: unknown): void {
  for (const source of openEventSources()) source.send(type, data);
}

/** Called with each stream as it opens: the fake API answers it with a snapshot. */
export function whenEventSourceOpens(answer: ((source: FakeEventSource) => void) | null): void {
  opened = answer;
}

/** No streams, no one answering: the shared setup calls it after each test. */
export function resetFakeEventSources(): void {
  sources = [];
  opened = null;
}
