import { describe, expect, it } from "vitest";
import { aSharer } from "../../../testing/factories/sharer.factory";
import { holds, isPlaying, mainKindOf, stagePick, streamsOf } from "./stage-pick.util";

describe("who is big", () => {
  it("nobody when nobody shares", () => {
    expect(stagePick([], null)).toBeNull();
    expect(stagePick([], "P0000007")).toBeNull();
  });

  it("the person sharing the longest, by default", () => {
    expect(stagePick(["P0000007", "P0000009"], null)).toBe("P0000007");
  });

  it("the person the viewer picked, while they share", () => {
    expect(stagePick(["P0000007", "P0000009"], "P0000009")).toBe("P0000009");
  });

  it("the longest sharing again when the picked person stops", () => {
    expect(stagePick(["P0000007", "P0000003"], "P0000009")).toBe("P0000007");
  });

  it("the longest remaining when the big one stops", () => {
    expect(stagePick(["P0000003", "P0000009"], null)).toBe("P0000003");
  });
});

describe("what of theirs is big", () => {
  it("their only stream, or with both the screen unless I swapped them", () => {
    const both = aSharer({ kinds: ["screen", "camera"] });
    expect(mainKindOf(both, false)).toBe("screen");
    expect(mainKindOf(both, true)).toBe("camera");
    expect(mainKindOf(aSharer({ kinds: ["camera"] }), false)).toBe("camera");
    expect(mainKindOf(null, false)).toBeNull();
  });

  it("plays once its video arrives", () => {
    const sharer = aSharer();
    expect(isPlaying(sharer, "screen")).toBe(true);
    const { remote: _arrived, ...stillLoading } = sharer.screen!;
    const loading = { ...sharer, screen: stillLoading };
    expect(isPlaying(loading, "screen")).toBe(false);
  });
});

describe("a pick", () => {
  it("holds while one of the streams live when it was made still is", () => {
    const both = aSharer({ id: "P0000007", kinds: ["screen", "camera"] });
    const pick = { personId: "P0000007", streams: streamsOf(both) };
    const { screen: _gone, ...cameraOnly } = both;
    expect(holds(pick, [cameraOnly])).toBe(true);
  });

  it("lapses once that person stops, even if they share again later", () => {
    const pick = { personId: "P0000007", streams: [1000] };
    const again = aSharer({ id: "P0000007" });
    again.screen!.startedAt = 5000;
    expect(holds(pick, [])).toBe(false);
    expect(holds(pick, [again])).toBe(false);
  });
});
