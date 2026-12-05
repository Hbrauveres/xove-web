import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AreaPoint } from "../types/colour-picker.types";
import { useAreaDrag } from "./use-area-drag.hook";

function Area({ onMove }: { onMove: (p: AreaPoint) => void }) {
  return <div data-testid="area" {...useAreaDrag(onMove)} />;
}

const placed = (el: HTMLElement) =>
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 100 }));

describe("the square, dragged", () => {
  it("follows the pointer while it's pressed, even past its edge, and stops when let go", () => {
    const onMove = vi.fn();
    render(<Area onMove={onMove} />);
    const area = screen.getByTestId("area");
    placed(area);
    fireEvent.pointerDown(area, { pointerId: 1, clientX: 50, clientY: 25 });
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 400, clientY: 50 });
    fireEvent.pointerUp(area, { pointerId: 1 });
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 100, clientY: 50 });
    expect(onMove.mock.calls.map(([p]) => p)).toEqual([
      { x: 0.25, y: 0.25 },
      { x: 1, y: 0.5 },
    ]);
  });

  it("ignores a move with nothing pressed", () => {
    const onMove = vi.fn();
    render(<Area onMove={onMove} />);
    fireEvent.pointerMove(screen.getByTestId("area"), { pointerId: 1, clientX: 50, clientY: 25 });
    expect(onMove).not.toHaveBeenCalled();
  });
});
