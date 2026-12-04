import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { aSharer } from "../../../testing/factories/sharer.factory";
import type { Sharer } from "../types/room-view.types";
import { useStage } from "./use-stage.hook";

describe("who is on my stage", () => {
  it("the longest sharing by default; a pick while that person shares; back to the longest when they stop", () => {
    const bruno = aSharer({ id: "P0000007", name: "Bruno" });
    const ana = aSharer({ id: "P0000003", name: "Ana" });
    const hook = renderHook(({ sharers }: { sharers: Sharer[] }) => useStage(sharers), {
      initialProps: { sharers: [bruno, ana] },
    });
    expect(hook.result.current.big?.person.id).toBe("P0000007");

    act(() => hook.result.current.pick("P0000003"));
    expect(hook.result.current.big?.person.id).toBe("P0000003");

    hook.rerender({ sharers: [bruno] });
    const anaAgain = aSharer({ id: "P0000003", name: "Ana" });
    anaAgain.screen!.startedAt += 60_000;
    hook.rerender({ sharers: [bruno, anaAgain] });
    expect(hook.result.current.big?.person.id).toBe("P0000007");
  });

  it("swaps a person's screen and camera, and picks one of their streams", () => {
    const both = aSharer({ id: "P0000007", kinds: ["screen", "camera"] });
    const hook = renderHook(() => useStage([both]));
    expect(hook.result.current.mainKind).toBe("screen");

    act(() => hook.result.current.toggleSwap("P0000007"));
    expect(hook.result.current.mainKind).toBe("camera");
    act(() => hook.result.current.pick("P0000007", "screen"));
    expect(hook.result.current.mainKind).toBe("screen");
  });

  it("gives the same value while nothing changes", () => {
    const sharers = [aSharer()];
    const hook = renderHook(() => useStage(sharers));
    const before = hook.result.current;
    hook.rerender();
    expect(hook.result.current).toBe(before);
  });

  it("swaps one person's screen and camera, not the next person's", () => {
    const bruno = aSharer({ id: "P0000007", kinds: ["screen", "camera"] });
    const ana = aSharer({ id: "P0000003", kinds: ["screen", "camera"] });
    const hook = renderHook(() => useStage([bruno, ana]));
    act(() => hook.result.current.toggleSwap("P0000007"));
    expect(hook.result.current.mainKind).toBe("camera");
    act(() => hook.result.current.pick("P0000003"));
    expect(hook.result.current.big?.person.id).toBe("P0000003");
    expect(hook.result.current.mainKind).toBe("screen");
  });
});
