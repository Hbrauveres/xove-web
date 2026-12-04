import { Observable, Subject } from "rxjs";
import {
  EVENT_TYPES,
  EVENTS_URL,
  RECONNECT_FIRST_MS,
  RECONNECT_GROWTH,
  RECONNECT_MOST_MS,
  REPLAY_LIMIT,
} from "./constants/event-stream.constants";
import type { XoveEvent } from "./types/xove-event.types";
import { parseEvent } from "./utils/parse-event.util";

/**
 * The tab's one stream of events from the API (`/api/events`): a snapshot, then every change this
 * person may see. Signing in connects it, signing out disconnects it; while it's wanted, it's kept
 * open: the browser reconnects a dropped one itself, and a refused one is opened again after a
 * growing wait. `eventStream` is the one instance.
 */
class EventStreamService {
  #wanted = false;
  #source: EventSource | null = null;
  #retry: number | undefined;
  #attempt = 0;
  readonly #live = new Subject<XoveEvent>();
  /** The last snapshot and every event since, for whoever subscribes later. */
  #sinceSnapshot: XoveEvent[] = [];

  /** Every event: first the last snapshot and what followed it, then each as it comes. */
  readonly events$ = new Observable<XoveEvent>((subscriber) => {
    for (const event of [...this.#sinceSnapshot]) subscriber.next(event);
    return this.#live.subscribe(subscriber);
  });

  /**
   * Each time the API refuses the stream (the browser gives up on it): a signed-out session, too many
   * tabs, or the API away. Whoever knows who's signed in checks again.
   */
  readonly #refused = new Subject<void>();
  readonly refused$ = this.#refused.asObservable();

  /** Opens the stream, once; calling it again while it's open changes nothing. */
  connect(): void {
    if (this.#wanted) return;
    this.#wanted = true;
    this.#open();
  }

  /** Closes it, and forgets what it said. */
  disconnect(): void {
    this.#wanted = false;
    this.#close();
    this.#sinceSnapshot = [];
    this.#attempt = 0;
  }

  /** Closed and forgotten: the tests' shared setup calls it after each test. */
  reset(): void {
    this.disconnect();
  }

  #open(): void {
    const source = new EventSource(EVENTS_URL);
    this.#source = source;
    for (const type of EVENT_TYPES) {
      source.addEventListener(type, (message) => this.#receive(type, String(message.data)));
    }
    source.onerror = () => {
      // Still connecting: the browser tries again by itself. Closed: it gave up, so we do, later.
      if (source.readyState === EventSource.CLOSED && this.#source === source) {
        this.#later();
        this.#refused.next();
      }
    };
  }

  #close(): void {
    window.clearTimeout(this.#retry);
    this.#retry = undefined;
    this.#source?.close();
    this.#source = null;
  }

  #later(): void {
    this.#close();
    const wait = Math.min(RECONNECT_FIRST_MS * RECONNECT_GROWTH ** this.#attempt, RECONNECT_MOST_MS);
    this.#attempt += 1;
    this.#retry = window.setTimeout(() => this.#open(), wait);
  }

  #receive(type: string, data: string): void {
    const event = parseEvent(type, data);
    if (event === null) return;
    if (event.type === "snapshot") {
      this.#sinceSnapshot = [event];
      this.#attempt = 0;
    } else if (this.#sinceSnapshot.length >= REPLAY_LIMIT) {
      // Too much to keep: a fresh snapshot says the same in one event.
      this.#sinceSnapshot = [];
      this.#close();
      this.#open();
    } else {
      this.#sinceSnapshot.push(event);
    }
    this.#live.next(event);
  }
}

export const eventStream = new EventStreamService();
