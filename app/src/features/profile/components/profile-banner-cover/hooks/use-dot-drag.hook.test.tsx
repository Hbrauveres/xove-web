import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import type { BannerColour } from "@services/xove-api-service";
import type { CoverDots } from "../types/profile-banner-cover.types";
import { useDotDrag } from "./use-dot-drag.hook";

const dots = (placeLocked = false): CoverDots => ({
  type: "spots",
  count: 2,
  locks: [0, 1, 2].map(() => ({ colour: false, strength: false, place: placeLocked })),
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
    { colour: "#e0744a", strength: 80, x: 70, y: 40 },
    { colour: "#c23d78", strength: 55, x: 45, y: 60 },
  ],
});

function Cover({ state, onMove }: { state: CoverDots; onMove: (c: BannerColour[]) => void }) {
  const cover = useRef<HTMLDivElement>(null);
  const { handlersFor, dragging } = useDotDrag(cover, state, onMove);
  return (
    <div ref={cover} data-testid="cover" data-dragging={dragging || undefined}>
      <button type="button" aria-label="Colour 1's place" {...handlersFor(0)} />
    </div>
  );
}

const sized = () =>
  vi
    .spyOn(screen.getByTestId("cover"), "getBoundingClientRect")
    .mockReturnValue(DOMRect.fromRect({ x: 0, y: 0, width: 400, height: 200 }));

describe("the dots, dragged", () => {
  it("follow the pointer on the cover while pressed, and say they're dragging", () => {
    const onMove = vi.fn();
    render(<Cover state={dots()} onMove={onMove} />);
    sized();
    const dot = screen.getByRole("button", { name: "Colour 1's place" });
    fireEvent.pointerDown(dot, { pointerId: 1, clientX: 80, clientY: 60 });
    expect(screen.getByTestId("cover")).toHaveAttribute("data-dragging");
    fireEvent.pointerMove(dot, { pointerId: 1, clientX: 200, clientY: 50 });
    fireEvent.pointerMove(dot, { pointerId: 1, clientX: 900, clientY: -50 });
    fireEvent.pointerUp(dot, { pointerId: 1 });
    fireEvent.pointerMove(dot, { pointerId: 1, clientX: 100, clientY: 100 });
    expect(onMove.mock.calls.map(([c]) => [c[0].x, c[0].y])).toEqual([
      [50, 25],
      [100, 0],
    ]);
    expect(screen.getByTestId("cover")).not.toHaveAttribute("data-dragging");
  });

  it("stay wholly on the cover, half a dot in from its edges", () => {
    const onMove = vi.fn();
    render(<Cover state={dots()} onMove={onMove} />);
    sized();
    const dot = screen.getByRole("button", { name: "Colour 1's place" });
    Object.defineProperty(dot, "offsetWidth", { value: 26 });
    fireEvent.pointerDown(dot, { pointerId: 1, clientX: 80, clientY: 60 });
    fireEvent.pointerMove(dot, { pointerId: 1, clientX: 900, clientY: -50 });
    expect(onMove).toHaveBeenLastCalledWith(expect.arrayContaining([expect.objectContaining({ x: 96.75, y: 6.5 })]));
  });

  it("move by the arrow keys, further with Shift", () => {
    const onMove = vi.fn();
    render(<Cover state={dots()} onMove={onMove} />);
    const dot = screen.getByRole("button", { name: "Colour 1's place" });
    fireEvent.keyDown(dot, { key: "ArrowRight" });
    fireEvent.keyDown(dot, { key: "ArrowUp", shiftKey: true });
    fireEvent.keyDown(dot, { key: "Enter" });
    expect(onMove.mock.calls.map(([c]) => [c[0].x, c[0].y])).toEqual([
      [21, 30],
      [20, 20],
    ]);
  });

  it("don't move when their place is locked", () => {
    const onMove = vi.fn();
    render(<Cover state={dots(true)} onMove={onMove} />);
    sized();
    const dot = screen.getByRole("button", { name: "Colour 1's place" });
    fireEvent.pointerDown(dot, { pointerId: 1, clientX: 80, clientY: 60 });
    fireEvent.pointerMove(dot, { pointerId: 1, clientX: 200, clientY: 50 });
    fireEvent.keyDown(dot, { key: "ArrowRight" });
    expect(onMove.mock.calls.every(([c]) => c[0].x === 20)).toBe(true);
    expect(screen.getByTestId("cover")).not.toHaveAttribute("data-dragging");
  });
});
