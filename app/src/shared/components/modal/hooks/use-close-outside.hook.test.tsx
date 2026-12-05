import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { expect, it, vi } from "vitest";
import { useCloseOutside } from "./use-close-outside.hook";

function Dialog({ on, onCancel }: { on: boolean; onCancel: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useCloseOutside(dialog, on, onCancel);
  return (
    <dialog ref={dialog} open aria-label="Your banner">
      <p>Colours</p>
    </dialog>
  );
}

const clickOutside = () => {
  const dialog = screen.getByRole("dialog");
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 300));
  fireEvent.click(dialog, { clientX: 5, clientY: 5 });
};

it("asks on a click outside the box, when told to", () => {
  const onCancel = vi.fn();
  render(<Dialog on onCancel={onCancel} />);
  fireEvent.click(screen.getByText("Colours"), { clientX: 5, clientY: 5 });
  expect(onCancel).not.toHaveBeenCalled();
  clickOutside();
  expect(onCancel).toHaveBeenCalledOnce();
});

it("does nothing when not told to", () => {
  const onCancel = vi.fn();
  render(<Dialog on={false} onCancel={onCancel} />);
  clickOutside();
  expect(onCancel).not.toHaveBeenCalled();
});
