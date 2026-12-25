import type { RemoteParticipant } from "livekit-client";
import { describe, expect, it } from "vitest";
import { Room } from "../../testing/fakes/livekit.fake";
import { RemoteMediaReader } from "./remote-media.adapter";

/** Someone in a fresh fake room, as LiveKit hands them over. */
function someone() {
  const room = new Room();
  const person = room.join("P0000002", "Marina") as unknown as RemoteParticipant;
  return { room, person };
}

describe("reading what someone sends", () => {
  it("is nothing while they send nothing", () => {
    const { person } = someone();
    expect(new RemoteMediaReader().read(person)).toBeUndefined();
  });

  it("reads their screen, its sound and their voice; who's talking is measured elsewhere", () => {
    const { room, person } = someone();
    room.publishScreen("P0000002", { height: 1080, withSound: true, layers: 3 });
    room.publishVoice("P0000002");
    room.setSpeaking("P0000002", true);

    const media = new RemoteMediaReader().read(person)!;

    expect(media.screen).toMatchObject({ height: 1080, layers: 3 });
    // The video server's own guess isn't read: the speaking service measures it.
    expect(media).toMatchObject({ hasSound: true, hasVoice: true, speaking: false });
  });

  it("makes the same actions for the same publication, so an unchanged person stays equal", () => {
    const { room, person } = someone();
    room.publishScreen("P0000002", { withSound: true });
    const reader = new RemoteMediaReader();

    const first = reader.read(person)!;
    const again = reader.read(person)!;

    expect(again.setSoundOn).toBe(first.setSoundOn);
    expect(again.screen?.setQuality).toBe(first.screen?.setQuality);
  });

  it("downloads their screen's sound only when asked, once", () => {
    const { room, person } = someone();
    room.publishScreen("P0000002", { withSound: true });
    const media = new RemoteMediaReader().read(person)!;

    media.setSoundOn(false);
    media.setSoundOn(false);

    expect(room.soundPublication("P0000002")?.setSubscribed).toHaveBeenCalledTimes(1);
  });
});

describe("a screen sent through the graphics card", () => {
  it("shows the small track, and the big one once it's on the big player", () => {
    const { room, person } = someone();
    const { high, low } = room.publishCardScreen("P0000002");
    const changed: RemoteParticipant[] = [];
    const reader = new RemoteMediaReader((p) => changed.push(p));

    const small = reader.read(person)!.screen!;
    expect(small.video).toBe(low);
    expect(small).toMatchObject({ height: 1080, layers: 2 });

    small.showBig?.(true);
    expect(changed).toEqual([person]);
    expect(reader.read(person)!.screen!.video).toBe(high);
    reader.close();
  });
});
