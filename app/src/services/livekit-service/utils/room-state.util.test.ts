import { describe, expect, it } from "vitest";
import { aTrack, someMedia } from "../../../testing/factories/remote-media.factory";
import type { LocalMedia } from "../types/livekit.types";
import { heardAs, withLocal, withOthers, withPerson, withSpeakers } from "./room-state.util";

const room = () => {
  const marina = someMedia({ voice: aTrack(), hasVoice: true });
  const rafa = someMedia({ hasVoice: true, voice: aTrack() });
  return { marina, rafa, remote: { P0000002: marina, P0000003: rafa } };
};

describe("the room's state, person by person", () => {
  it("reads someone with whether they're talking now, keeping the same object when that's unchanged", () => {
    const { marina } = room();
    expect(heardAs("P0000002", marina, new Set())).toBe(marina);
    expect(heardAs("P0000002", marina, new Set(["P0000002"]))).toEqual({ ...marina, speaking: true });
    expect(heardAs("P0000002", { ...marina, hasVoice: false }, new Set(["P0000002"]))?.speaking).toBe(false);
    expect(heardAs("P0000002", undefined, new Set(["P0000002"]))).toBeUndefined();
  });

  it("someone starting to talk changes only their talking state; everyone else stays the same object", () => {
    const { marina, rafa, remote } = room();

    const next = withSpeakers(remote, new Set(["P0000002"]));

    expect(next["P0000002"]).toEqual({ ...marina, speaking: true });
    expect(next["P0000003"]).toBe(rafa);
    expect(withSpeakers(next, new Set(["P0000002"]))).toBe(next);
  });

  it("never shows someone talking whose voice is off", () => {
    const quiet = someMedia({ hasVoice: false });
    expect(withSpeakers({ P0000004: quiet }, new Set(["P0000004"]))["P0000004"]).toBe(quiet);
  });

  it("someone's camera starting changes only their entry", () => {
    const { marina, rafa, remote } = room();
    const camera = { video: aTrack(), setQuality: () => {} };

    const next = withPerson(remote, "P0000002", { ...marina, camera });

    expect(next["P0000002"]?.camera).toBe(camera);
    expect(next["P0000003"]).toBe(rafa);
  });

  it("an event that changes nothing keeps the whole record", () => {
    const { marina, remote } = room();
    expect(withPerson(remote, "P0000002", { ...marina })).toBe(remote);
  });

  it("someone leaving takes only their entry out", () => {
    const { rafa, remote } = room();
    const next = withPerson(remote, "P0000002", undefined);
    expect(next).toEqual({ P0000003: rafa });
    expect(withPerson(next, "P0000002", undefined)).toBe(next);
  });

  it("someone joining changes the list of people; the same people keep the same list", () => {
    const before = [{ identity: "P0000002", name: "Marina" }];
    const joined = [...before, { identity: "P0000005", name: "Bruno" }];

    expect(withOthers(before, joined)).toBe(joined);
    expect(withOthers(joined, [...joined.map((p) => ({ ...p }))])).toBe(joined);
  });

  it("what I send keeps its object until something about it changes", () => {
    const mine: LocalMedia = {
      publishing: { screen: true, camera: false },
      local: {},
      screenSurface: undefined,
      cameraId: undefined,
      voice: false,
      localVoice: undefined,
      micInput: undefined,
    };
    expect(withLocal(mine, { ...mine, publishing: { ...mine.publishing } })).toBe(mine);
    const voiced = withLocal(mine, { ...mine, publishing: { ...mine.publishing }, voice: true });
    expect(voiced.voice).toBe(true);
    expect(voiced.publishing).toBe(mine.publishing);
  });
});
