import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eventSources, openEventSources, sendEvent } from "@testing/fakes/event-source.fake";
import { REPLAY_LIMIT } from "./constants/event-stream.constants";
import { eventStream } from "./event-stream.service";
import type { XoveEvent } from "./types/xove-event.types";

const heard = () => {
  const events: XoveEvent[] = [];
  const subscription = eventStream.events$.subscribe((e) => events.push(e));
  return { events, stop: () => subscription.unsubscribe() };
};

describe("eventStream", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => eventStream.reset());

  it("opens one stream on /api/events, however often it's asked", () => {
    eventStream.connect();
    eventStream.connect();

    expect(eventSources()).toHaveLength(1);
    expect(eventSources()[0]?.url).toBe("/api/events");
  });

  it("gives each event, typed, to everyone listening, and drops unknown ones", () => {
    eventStream.connect();
    const ana = heard();

    sendEvent("person.left", { code: "ANA00001" });
    sendEvent("room.renamed", { name: "x" });

    expect(ana.events).toEqual([{ type: "person.left", data: { code: "ANA00001" } }]);
  });

  it("gives a late listener the last snapshot and every event since", () => {
    eventStream.connect();
    sendEvent("person.left", { code: "OLD00001" });
    sendEvent("snapshot", { me: null, seat: null, room: null, admin: null });
    sendEvent("person.left", { code: "ANA00001" });

    const late = heard();

    expect(late.events.map((e) => e.type)).toEqual(["snapshot", "person.left"]);
  });

  it("leaves a dropped stream to the browser, and opens a refused one again, later each time", () => {
    eventStream.connect();
    eventSources()[0]?.drop();
    vi.advanceTimersByTime(60_000);
    expect(eventSources()).toHaveLength(1);

    eventSources()[0]?.refuse();
    vi.advanceTimersByTime(999);
    expect(openEventSources()).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(openEventSources()).toHaveLength(1);

    eventSources()[1]?.refuse();
    vi.advanceTimersByTime(1999);
    expect(openEventSources()).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(openEventSources()).toHaveLength(1);
  });

  it("says when the API refuses the stream, not when it only drops", () => {
    const told = vi.fn();
    const subscription = eventStream.refused$.subscribe(told);
    eventStream.connect();

    const source = openEventSources()[0];
    source?.drop();
    expect(told).not.toHaveBeenCalled();
    source?.refuse();
    expect(told).toHaveBeenCalledTimes(1);
    subscription.unsubscribe();
  });

  it("starts the waits over once a snapshot comes", () => {
    eventStream.connect();
    eventSources()[0]?.refuse();
    vi.advanceTimersByTime(1000);
    sendEvent("snapshot", { me: null, seat: null, room: null, admin: null });

    eventSources()[1]?.refuse();
    vi.advanceTimersByTime(1000);

    expect(openEventSources()).toHaveLength(1);
  });

  it("opens again for a fresh snapshot instead of keeping too many events", () => {
    eventStream.connect();
    sendEvent("snapshot", { me: null, seat: null, room: null, admin: null });
    for (let i = 0; i < REPLAY_LIMIT; i += 1) sendEvent("person.left", { code: "ANA00001" });

    expect(eventSources()).toHaveLength(2);
    expect(openEventSources()).toHaveLength(1);
  });

  it("closes on disconnect, forgets, and doesn't open again", () => {
    eventStream.connect();
    sendEvent("snapshot", { me: null, seat: null, room: null, admin: null });

    eventStream.disconnect();
    vi.advanceTimersByTime(60_000);

    expect(openEventSources()).toHaveLength(0);
    expect(heard().events).toEqual([]);
  });
});
