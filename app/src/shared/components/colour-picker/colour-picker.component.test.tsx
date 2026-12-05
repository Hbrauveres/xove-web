import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ColourPicker } from "./colour-picker.component";

function Swatch({ start = "#7b3fd6", onChange = () => undefined }: { start?: string; onChange?: (c: string) => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [colour, setColour] = useState(start);
  return (
    <>
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Colour 1
      </button>
      <span data-testid="chosen">{colour}</span>
      <button type="button">Elsewhere</button>
      <ColourPicker
        open={open}
        anchor={button}
        colour={colour}
        label="Colour 1"
        onChange={(c) => {
          setColour(c);
          onChange(c);
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

const opened = async (props: Parameters<typeof Swatch>[0] = {}) => {
  render(<Swatch {...props} />);
  await userEvent.click(screen.getByRole("button", { name: "Colour 1" }));
  return screen.getByRole("dialog", { name: "Colour 1" });
};

describe("the colour picker", () => {
  it("opens from its swatch as a card named after the colour, and shows nothing while closed", async () => {
    render(<Swatch />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Colour 1" }));
    expect(screen.getByRole("dialog", { name: "Colour 1" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Colour code" })).toHaveValue("#7b3fd6");
  });

  it("sets a ready colour, and marks it as the one chosen", async () => {
    await opened();
    await userEvent.click(screen.getByRole("button", { name: "Green" }));
    expect(screen.getByTestId("chosen")).toHaveTextContent("#3fc46a");
    expect(screen.getByRole("button", { name: "Green" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("textbox", { name: "Colour code" })).toHaveValue("#3fc46a");
  });

  it("sets a typed code, with or without its #", async () => {
    await opened();
    const code = screen.getByRole("textbox", { name: "Colour code" });
    await userEvent.clear(code);
    await userEvent.type(code, "2FC1C9");
    expect(screen.getByTestId("chosen")).toHaveTextContent("#2fc1c9");
  });

  it("moves the hue, the saturation and the brightness by their sliders, the keyboard's way in", async () => {
    const onChange = vi.fn();
    await opened({ start: "#ff0000", onChange });
    fireEvent.change(screen.getByRole("slider", { name: "Hue" }), { target: { value: "120" } });
    expect(onChange).toHaveBeenLastCalledWith("#00ff00");
    fireEvent.change(screen.getByRole("slider", { name: "Saturation" }), { target: { value: "50" } });
    expect(onChange).toHaveBeenLastCalledWith("#80ff80");
    fireEvent.change(screen.getByRole("slider", { name: "Brightness" }), { target: { value: "0" } });
    expect(onChange).toHaveBeenLastCalledWith("#000000");
  });

  it("sets saturation and brightness where the square is pressed", async () => {
    const onChange = vi.fn();
    await opened({ start: "#ff0000", onChange });
    const square = screen.getByRole("slider", { name: "Saturation" }).parentElement as HTMLElement;
    vi.spyOn(square, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 100 }),
    );
    fireEvent.pointerDown(square, { pointerId: 1, clientX: 200, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith("#800000");
  });

  it("closes alone on Esc, back to its swatch", async () => {
    await opened();
    await userEvent.click(screen.getByRole("button", { name: "Teal" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Colour 1" })).toHaveFocus();
    expect(screen.getByTestId("chosen")).toHaveTextContent("#2fc1c9");
  });

  it("closes on a press outside", async () => {
    await opened();
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
