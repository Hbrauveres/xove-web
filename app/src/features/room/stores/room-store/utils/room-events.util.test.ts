import { describe, expect, it } from "vitest";
import type { StreamsState } from "@services/xove-api-service";
import { roomAfter } from "./room-events.util";

const ME = "MEME0001";
const ANA = "ANA00001";

const aRoom = (): StreamsState => ({
  streams: [],
  free: 6,
  places: 6,
  seated: true,
  seats: { total: 20, taken: 2, waiting: 0 },
  watching: [],
  here: [
    { code: ME, name: "Me", picture: null, since: "2026-12-04T20:00:00Z", mine: true },
    { code: ANA, name: "Ana", picture: null, since: "2026-12-04T20:01:00Z", mine: false },
  ],
});

const anasScreen = (quality: "1080p" | "720p" = "1080p") => ({
  type: "stream.updated" as const,
  data: {
    kind: "screen" as const,
    code: ANA,
    name: "Ana",
    picture: null,
    since: "2026-12-04T20:02:00Z",
    settings: { quality, mode: "smooth" as const },
  },
});

describe("roomAfter", () => {
  it("adds a stream, takes a place, and changes it in place when it's told again", () => {
    const started = roomAfter(aRoom(), anasScreen(), ME);
    expect(started.streams).toMatchObject([{ code: ANA, kind: "screen", mine: false }]);
    expect(started.free).toBe(5);

    const changed = roomAfter(started, anasScreen("720p"), ME);
    expect(changed.streams).toHaveLength(1);
    expect(changed.streams[0]?.settings.quality).toBe("720p");
    expect(changed.free).toBe(5);
  });

  it("marks my own stream as mine", () => {
    const mine = roomAfter(aRoom(), { ...anasScreen(), data: { ...anasScreen().data, code: ME } }, ME);

    expect(mine.streams[0]?.mine).toBe(true);
  });

  it("ends a stream and frees its place; ending it twice changes nothing", () => {
    const live = roomAfter(aRoom(), anasScreen(), ME);
    const ended = roomAfter(live, { type: "stream.ended", data: { code: ANA, kind: "screen" } }, ME);

    expect(ended.streams).toEqual([]);
    expect(ended.free).toBe(6);
    expect(roomAfter(ended, { type: "stream.ended", data: { code: ANA, kind: "screen" } }, ME)).toBe(ended);
  });

  it("follows who arrives and leaves, once each", () => {
    const arrived = { code: "BIA00002", name: "Bia", picture: null, since: "2026-12-04T20:03:00Z" };
    const twice = roomAfter(
      roomAfter(aRoom(), { type: "person.arrived", data: arrived }, ME),
      {
        type: "person.arrived",
        data: arrived,
      },
      ME,
    );
    expect(twice.here?.filter((h) => h.code === "BIA00002")).toHaveLength(1);

    const left = roomAfter(twice, { type: "person.left", data: { code: ANA } }, ME);
    expect(left.here?.map((h) => h.code)).toEqual([ME, "BIA00002"]);
  });

  it("renames someone on their streams and where they're here", () => {
    const live = roomAfter(aRoom(), anasScreen(), ME);

    const renamed = roomAfter(
      live,
      { type: "person.changed", data: { code: ANA, name: "Ana Clara", picture: "/p/2" } },
      ME,
    );

    expect(renamed.streams[0]).toMatchObject({ name: "Ana Clara", picture: "/p/2" });
    expect(renamed.here?.find((h) => h.code === ANA)).toMatchObject({ name: "Ana Clara", picture: "/p/2" });
  });

  it("follows who watches what, one stage each", () => {
    const watching = roomAfter(
      aRoom(),
      { type: "watch.updated", data: { code: ME, sharerCode: ANA, kind: "screen" } },
      ME,
    );
    const moved = roomAfter(
      watching,
      { type: "watch.updated", data: { code: ME, sharerCode: ANA, kind: "camera" } },
      ME,
    );
    expect(moved.watching).toEqual([{ code: ME, sharerCode: ANA, kind: "camera", mine: true }]);

    expect(roomAfter(moved, { type: "watch.cleared", data: { code: ME } }, ME).watching).toEqual([]);
  });

  it("takes how full the room is, and ignores events about something else", () => {
    const room = aRoom();

    expect(roomAfter(room, { type: "seats.updated", data: { total: 20, taken: 3, waiting: 1 } }, ME).seats).toEqual({
      total: 20,
      taken: 3,
      waiting: 1,
    });
    expect(roomAfter(room, { type: "member.removed", data: { code: ANA } }, ME)).toBe(room);
  });
});
