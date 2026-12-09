import { describe, expect, it } from "vitest";
import type { ActivityEvent } from "../../../../types/room-view.types";
import { activityRow } from "./activity-row.util";

const nameOf = () => "Bruno";
const started = (stream: "screen" | "camera"): ActivityEvent => ({
  id: "1",
  kind: "started",
  actorId: "b",
  at: 0,
  stream,
});
const live = () => true;

describe("an activity row", () => {
  it("is watchable when its stream is still live, and watched when it's on my stage", () => {
    expect(activityRow(started("camera"), { nameOf, meId: "me", isLive: live, watching: null })).toMatchObject({
      text: "Bruno turned on their camera",
      who: "Bruno",
      what: "turned on their camera",
      kind: "camera",
      personId: "b",
      watchable: true,
      watched: false,
      opensProfile: false,
    });
    expect(
      activityRow(started("screen"), { nameOf, meId: "me", isLive: live, watching: { personId: "b", kind: "screen" } })
        .watched,
    ).toBe(true);
    expect(
      activityRow(started("screen"), { nameOf, meId: "me", isLive: live, watching: { personId: "b", kind: "camera" } })
        .watched,
    ).toBe(false);
  });

  it("is text when the stream ended, or for people events", () => {
    expect(activityRow(started("screen"), { nameOf, meId: "me", isLive: () => false, watching: null }).watchable).toBe(
      false,
    );
    const joined: ActivityEvent = { id: "2", kind: "joined", actorId: "b", at: 0 };
    expect(activityRow(joined, { nameOf, meId: "me", isLive: live, watching: null })).toMatchObject({
      watchable: false,
    });
  });
});

describe("who an activity row is about", () => {
  it("is the person who did it, me included, and no one for a reconnection", () => {
    const ctx = { nameOf, meId: "me", isLive: live, watching: null };
    expect(activityRow({ id: "1", kind: "joined", actorId: "me", at: 0 }, ctx)).toMatchObject({
      personId: "me",
      who: "You",
      what: "joined",
    });
    expect(activityRow({ id: "2", kind: "reconnected", actorId: "me", at: 0 }, ctx)).toMatchObject({
      personId: null,
      who: null,
    });
  });
});
