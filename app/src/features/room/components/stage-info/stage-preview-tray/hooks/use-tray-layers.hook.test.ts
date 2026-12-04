import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { OpenRow } from "../../../../types/preview-tray.types";
import { useTrayLayers } from "./use-tray-layers.hook";

const row = (id: string): OpenRow => {
  const anchor = document.createElement("li");
  return { id, anchor, picture: anchor };
};

describe("useTrayLayers", () => {
  it("unrolls the new row while the last one rolls back, until it's gone", () => {
    const bruno = row("P0000002");
    const ana = row("P0000003");
    const { result, rerender } = renderHook(({ open }) => useTrayLayers(open), {
      initialProps: { open: bruno as OpenRow | null },
    });
    rerender({ open: ana });
    expect(result.current.layers.map((l) => [l.open.id, l.leaving])).toEqual([
      ["P0000002", true],
      ["P0000003", false],
    ]);
    act(() => result.current.gone("P0000002"));
    expect(result.current.layers.map((l) => l.open.id)).toEqual(["P0000003"]);
  });

  it("unrolls a row again when the pointer comes back while it rolls back", () => {
    const bruno = row("P0000002");
    const { result, rerender } = renderHook(({ open }) => useTrayLayers(open), {
      initialProps: { open: bruno as OpenRow | null },
    });
    rerender({ open: null });
    rerender({ open: bruno });
    expect(result.current.layers).toEqual([{ open: bruno, leaving: false }]);
  });
});
