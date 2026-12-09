import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Face } from "./face.component";

describe("a face", () => {
  it("in the room, shows the person's initial in their own colour, hidden from screen readers", () => {
    const { container } = render(<Face name="marina" hue={200} size={32} />);
    const face = container.firstElementChild as HTMLElement;
    expect(face).toHaveAttribute("data-initial", "M");
    expect(face.textContent).toBe("");
    expect(face).toHaveAttribute("aria-hidden", "true");
    const other = render(<Face name="Rafa" hue={20} size={32} />).container.firstElementChild as HTMLElement;
    expect(face.style.background).not.toBe("");
    expect(face.style.background).not.toBe(other.style.background);
  });

  it("rings a live person, around the face or inside its edge", () => {
    const { container, rerender } = render(<Face name="Rafa" hue={20} size={30} onAir />);
    expect(container.firstElementChild).toHaveAttribute("data-ring", "outside");
    rerender(<Face name="Rafa" hue={20} size={52} onAir ring="inside" />);
    expect(container.firstElementChild).toHaveAttribute("data-ring", "inside");
    rerender(<Face name="Rafa" hue={20} size={52} />);
    expect(container.firstElementChild).not.toHaveAttribute("data-ring");
  });

  it("turns a live face's ring to talking while that voice is sent, and only a live one", () => {
    const { container, rerender } = render(<Face name="Rafa" hue={20} size={52} onAir ring="inside" talking />);
    expect(container.firstElementChild).toHaveAttribute("data-talking");
    rerender(<Face name="Rafa" hue={20} size={52} onAir ring="inside" />);
    expect(container.firstElementChild).not.toHaveAttribute("data-talking");
    rerender(<Face name="Rafa" hue={20} size={52} talking />);
    expect(container.firstElementChild).not.toHaveAttribute("data-talking");
  });

  it("shows a user's photo, and their initial once the photo fails to load", () => {
    const { container } = render(<Face name="Ana" photo="https://example.com/ana.jpg" size={36} />);
    const photo = container.querySelector("img");
    expect(photo).toHaveAttribute("src", "https://example.com/ana.jpg");
    fireEvent.error(photo as HTMLImageElement);
    expect(container.querySelector("img")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("data-initial", "A");
  });

  it("as a tile, shows two initials, and falls back to them when the photo breaks", () => {
    const { container, rerender } = render(<Face look="tile" name="Henrique Brauveres" />);
    expect(container.firstElementChild).toHaveAttribute("data-initial", "HB");

    rerender(<Face look="tile" name="Henrique Brauveres" photo="https://example.com/h.jpg" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(container.firstElementChild).toHaveAttribute("data-initial", "HB");
  });
});
