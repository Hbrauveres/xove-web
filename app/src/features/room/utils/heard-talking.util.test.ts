import { describe, expect, it } from "vitest";
import { aSharer } from "@testing/factories/sharer.factory";
import { heardTalking } from "./heard-talking.util";

const heard = (voiceMuted = false) => ({ sound: { volume: 1, muted: false }, voice: { volume: 1, muted: voiceMuted } });

describe("heardTalking", () => {
  it("is true while someone's voice is on and they speak, and I hear them", () => {
    expect(heardTalking(aSharer({ hasVoice: true, speaking: true }), heard())).toBe(true);
  });

  it("is false while I muted them, their voice is off, or they're silent", () => {
    expect(heardTalking(aSharer({ hasVoice: true, speaking: true }), heard(true))).toBe(false);
    expect(heardTalking(aSharer({ hasVoice: false, speaking: true }), heard())).toBe(false);
    expect(heardTalking(aSharer({ hasVoice: true, speaking: false }), heard())).toBe(false);
  });

  it("is mine while my voice is sent, never from what's measured of others", () => {
    const me = { ...aSharer({ hasVoice: true, speaking: true }), isMe: true };
    expect(heardTalking(me, heard(), true)).toBe(true);
    expect(heardTalking(me, heard(), false)).toBe(false);
    expect(heardTalking(aSharer({ hasVoice: true, speaking: false }), heard(), true)).toBe(false);
  });
});
