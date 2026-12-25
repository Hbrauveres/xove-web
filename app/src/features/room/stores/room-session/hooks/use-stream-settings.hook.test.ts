import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Moved } from "@services/livekit-service";
import { useStreamSettings } from "./use-stream-settings.hook";

/** The hook with my screen live (or not), applying and asking the API through fakes. */
function settings(live = true, accepted = true) {
  const applySettings = vi.fn(async (): Promise<Moved | undefined> => undefined);
  const changeAtApi = vi.fn(async () => accepted);
  const register = vi.fn(async () => accepted);
  const streams = { screen: live, camera: false };
  const hook = renderHook(
    ({ cardGaveUp }: { cardGaveUp: number } = { cardGaveUp: 0 }) =>
      useStreamSettings({ live: streams, publishing: streams, applySettings, changeAtApi, register, cardGaveUp }),
    { initialProps: { cardGaveUp: 0 } },
  );
  return { hook, applySettings, changeAtApi, register };
}

const connection = { participantSid: "PA_me", trackSid: "TR_new" };

describe("how I send my streams", () => {
  it("remembers a change, and only remembers it while the stream isn't live", () => {
    const { hook, changeAtApi } = settings(false);
    act(() => hook.result.current.setPrefs("screen", { quality: "720p", mode: "sharp" }));
    expect(hook.result.current.prefs.screen).toEqual({ quality: "720p", mode: "sharp" });
    expect(localStorage.getItem("xove.share.quality")).toBe("720p");
    expect(changeAtApi).not.toHaveBeenCalled();
  });

  it("applies a change live, to the video and the API", async () => {
    const { hook, applySettings, changeAtApi } = settings();
    await act(async () => hook.result.current.setPrefs("screen", { quality: "480p", mode: "smooth" }));
    expect(applySettings).toHaveBeenCalledWith("screen", { quality: "480p", mode: "smooth" });
    expect(changeAtApi).toHaveBeenCalledWith("screen", { quality: "480p", mode: "smooth" });
  });

  it("puts a refused change back, on the video and in what's remembered", async () => {
    const { hook, applySettings } = settings(true, false);
    const before = hook.result.current.prefs.screen;
    await act(async () => hook.result.current.setPrefs("screen", { quality: "480p", mode: "sharp" }));
    expect(applySettings).toHaveBeenLastCalledWith("screen", before);
    expect(hook.result.current.prefs.screen).toEqual(before);
  });

  it("gives the same value while nothing changes", () => {
    const { hook } = settings();
    const before = hook.result.current;
    hook.rerender();
    expect(hook.result.current).toBe(before);
  });

  it("starts each stream from what this browser remembered", () => {
    localStorage.setItem("xove.share.quality", "720p");
    localStorage.setItem("xove.share.mode", "sharp");
    localStorage.setItem("xove.camera.quality", "480p");
    const { hook } = settings(false);
    expect(hook.result.current.prefs.screen).toEqual({ quality: "720p", mode: "sharp" });
    expect(hook.result.current.prefs.camera.quality).toBe("720p");
  });

  it("tells the API the new track before the old one goes, when the screen changes how it's sent", async () => {
    const { hook, applySettings, changeAtApi, register } = settings();
    const calls: string[] = [];
    const finish = vi.fn(async () => void calls.push("finish"));
    register.mockImplementation(async () => (calls.push("register"), true));
    applySettings.mockResolvedValueOnce({ connection, finish });

    await act(async () => hook.result.current.setPrefs("screen", { quality: "1080p", mode: "smooth", fps: 60 }));

    expect(register).toHaveBeenCalledWith("screen", connection, { quality: "1080p", mode: "smooth", fps: 60 });
    expect(finish).toHaveBeenCalledWith(true);
    expect(calls).toEqual(["register", "finish"]);
    expect(changeAtApi).not.toHaveBeenCalled();
  });

  it("keeps the old track when the API doesn't take the new one", async () => {
    const { hook, applySettings } = settings(true, false);
    const finish = vi.fn(async () => {});
    applySettings.mockResolvedValueOnce({ connection, finish });

    await act(async () => hook.result.current.setPrefs("screen", { quality: "1080p", mode: "smooth", fps: 60 }));

    expect(finish).toHaveBeenCalledWith(false);
    expect(hook.result.current.prefs.screen.fps).toBeUndefined();
  });

  it("goes to 30 fps when the graphics card stops keeping up", async () => {
    localStorage.setItem("xove.share.fps", "60");
    const { hook, applySettings } = settings();

    await act(async () => hook.rerender({ cardGaveUp: 1 }));

    expect(hook.result.current.prefs.screen.fps).toBe(30);
    expect(applySettings).toHaveBeenCalledWith("screen", expect.objectContaining({ fps: 30 }));
  });

  it("leaves a chosen 60 alone when the count starts over on rejoining", async () => {
    localStorage.setItem("xove.share.fps", "60");
    const { hook, applySettings } = settings();
    await act(async () => hook.rerender({ cardGaveUp: 1 }));
    await act(async () => hook.result.current.setPrefs("screen", { quality: "1080p", mode: "smooth", fps: 60 }));
    applySettings.mockClear();

    await act(async () => hook.rerender({ cardGaveUp: 0 }));

    expect(hook.result.current.prefs.screen.fps).toBe(60);
    expect(applySettings).not.toHaveBeenCalled();
  });
});
