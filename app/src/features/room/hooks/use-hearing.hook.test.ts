import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { aSharer } from "../../../testing/factories/sharer.factory";
import { aTrack } from "../../../testing/factories/track.factory";
import { useHearing } from "./use-hearing.hook";

/** Bruno on the stage and Ana in a preview, each sharing a screen with sound and talking. */
function twoSharers() {
  const switches = { P0000007: vi.fn(), P0000003: vi.fn() };
  const voices = { P0000007: vi.fn(), P0000003: vi.fn() };
  const sharer = (id: "P0000007" | "P0000003", name: string) =>
    aSharer({
      id,
      name,
      hasSound: true,
      sound: aTrack(),
      setSoundOn: switches[id],
      hasVoice: true,
      voice: aTrack(),
      setVoiceOn: voices[id],
    });
  return { sharers: [sharer("P0000007", "Bruno"), sharer("P0000003", "Ana")], switches, voices };
}

describe("what I hear", () => {
  it("hears the stage, downloads it always, and leaves a preview off and not downloaded", () => {
    const { sharers, switches } = twoSharers();
    const hook = renderHook(() => useHearing(sharers, "P0000007"));

    expect(hook.result.current.hearOf("P0000007").sound.muted).toBe(false);
    expect(hook.result.current.hearOf("P0000003").sound.muted).toBe(true);
    expect(switches["P0000007"]).toHaveBeenLastCalledWith(true);
    expect(switches["P0000003"]).toHaveBeenLastCalledWith(false);
    expect(hook.result.current.previewSounds).toEqual([]);
  });

  it("turns a preview's sound on: it's downloaded and plays, at its own volume", () => {
    const { sharers, switches } = twoSharers();
    const hook = renderHook(() => useHearing(sharers, "P0000007"));
    const ana = hook.result.current.hearOf("P0000003");

    act(() => hook.result.current.setHear("P0000003", { ...ana, sound: { volume: 0.4, muted: false } }));

    expect(switches["P0000003"]).toHaveBeenLastCalledWith(true);
    expect(hook.result.current.previewSounds).toEqual([expect.objectContaining({ id: "P0000003", volume: 0.4 })]);
  });

  it("keeps each person's switch wherever they are", () => {
    const { sharers } = twoSharers();
    const hook = renderHook(({ big }) => useHearing(sharers, big), { initialProps: { big: "P0000007" } });
    const ana = hook.result.current.hearOf("P0000003");
    act(() => hook.result.current.setHear("P0000003", { ...ana, voice: { ...ana.voice, muted: false } }));

    hook.rerender({ big: "P0000003" });
    hook.rerender({ big: "P0000007" });

    expect(hook.result.current.hearOf("P0000003").voice.muted).toBe(false);
  });

  it("remembers the stage's volume as where the next person starts; a preview's never moves it", () => {
    const { sharers } = twoSharers();
    const hook = renderHook(() => useHearing(sharers, "P0000007"));
    const bruno = hook.result.current.hearOf("P0000007");
    act(() => hook.result.current.setHear("P0000007", { ...bruno, sound: { volume: 0.3, muted: false } }));
    const ana = hook.result.current.hearOf("P0000003");
    act(() => hook.result.current.setHear("P0000003", { ...ana, sound: { volume: 0.9, muted: false } }));

    expect(localStorage.getItem("xove.watch.volume")).toBe("0.3");
    expect(hook.result.current.stageSound.volume).toBe(0.3);
  });

  it("gives the same value while nothing changes", () => {
    const { sharers } = twoSharers();
    const hook = renderHook(() => useHearing(sharers, "P0000007"));
    const before = hook.result.current;
    hook.rerender();
    expect(hook.result.current).toBe(before);
  });
});
