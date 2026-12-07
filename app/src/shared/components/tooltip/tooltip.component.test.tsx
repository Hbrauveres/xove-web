import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TIP_REST_MS } from "@shared/constants/floating.constants";
import { Tooltip } from "./tooltip.component";
import { floatingStore } from "@shared/stores/floating-store";

beforeEach(() => vi.useFakeTimers());

const shown = () => document.querySelector('[role="tooltip"][data-shown]');

function setup(props: { text?: string | undefined; hidden?: boolean } = {}) {
  render(
    <div>
      <Tooltip text="Turn on your camera" {...props}>
        <button>Camera</button>
      </Tooltip>
      <Tooltip text="Settings">
        <button>Cog</button>
      </Tooltip>
    </div>,
  );
  return { camera: screen.getByRole("button", { name: "Camera" }), cog: screen.getByRole("button", { name: "Cog" }) };
}

describe("the app's one tooltip", () => {
  it("shows after a short rest of the mouse, and goes the moment it leaves", () => {
    const { camera } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    expect(shown()).toBeNull();
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    expect(shown()).toHaveTextContent("Turn on your camera");
    expect(TIP_REST_MS).toBe(120);
    fireEvent.pointerLeave(camera, { pointerType: "mouse" });
    expect(shown()).toBeNull();
  });

  it("shows the next one at once while the pointer travels along a row", () => {
    const { camera, cog } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    fireEvent.pointerLeave(camera, { pointerType: "mouse" });
    fireEvent.pointerEnter(cog, { pointerType: "mouse" });
    expect(shown()).toHaveTextContent("Settings");
  });

  it("waits for its rest again once reset, however recently another one hid", () => {
    const { camera, cog } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    fireEvent.pointerLeave(camera, { pointerType: "mouse" });
    floatingStore.reset();
    fireEvent.pointerEnter(cog, { pointerType: "mouse" });
    expect(shown()).toBeNull();
  });

  it("shows only one at a time", () => {
    const { camera, cog } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    fireEvent.pointerEnter(cog, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    expect(document.querySelectorAll('[role="tooltip"][data-shown]')).toHaveLength(1);
    expect(shown()).toHaveTextContent("Settings");
  });

  it("never shows by touch: a finger gets the toast instead", () => {
    const { camera } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "touch" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS * 3));
    expect(shown()).toBeNull();
  });

  it("goes when the control is pressed", () => {
    const { camera } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    fireEvent.pointerDown(camera, { pointerType: "mouse" });
    expect(shown()).toBeNull();
  });

  it("describes its control for screen readers, shown or not", () => {
    const { camera } = setup();
    expect(camera).toHaveAccessibleDescription("Turn on your camera");
  });

  it("keeps quiet when told to (a drop-up open over its control), still describing it for screen readers", () => {
    const quiet = setup({ hidden: true });
    fireEvent.pointerEnter(quiet.camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    expect(shown()).toBeNull();
    expect(quiet.camera).toHaveAccessibleDescription("Turn on your camera");
  });

  it("shows on keyboard focus, and goes when the focus moves on", () => {
    const { camera } = setup();
    act(() => camera.focus());
    expect(shown()).toHaveTextContent("Turn on your camera");
    act(() => camera.blur());
    expect(shown()).toBeNull();
  });

  it("sits above its control, or below it where there's no room above", () => {
    const { camera } = setup();
    const at = (top: number) => {
      vi.spyOn(camera, "getBoundingClientRect").mockReturnValue({
        top,
        bottom: top + 44,
        left: 100,
        right: 144,
        width: 44,
        height: 44,
      } as DOMRect);
      fireEvent.pointerEnter(camera, { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(TIP_REST_MS));
      const tip = shown() as HTMLElement;
      fireEvent.pointerLeave(camera, { pointerType: "mouse" });
      return parseFloat(tip.style.top);
    };
    expect(at(400)).toBeLessThan(400);
    expect(at(2)).toBeGreaterThanOrEqual(46);
  });

  it("floats inside the browser's fullscreen, where only the fullscreen element is drawn", () => {
    const { camera } = setup();
    const full = document.createElement("div");
    document.body.append(full);
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => full });
    try {
      fireEvent.pointerEnter(camera, { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(TIP_REST_MS));
      expect(full).toContainElement(shown() as HTMLElement);
    } finally {
      delete (document as { fullscreenElement?: Element }).fullscreenElement;
      full.remove();
    }
  });

  it("doesn't repeat a control's name to a screen reader", () => {
    render(
      <Tooltip text="Settings">
        <button aria-label="Settings">⚙</button>
      </Tooltip>,
    );
    expect(screen.getByRole("button", { name: "Settings" })).not.toHaveAccessibleDescription();
  });

  it("pops only when it says a cut text whole; a plain one just fades in", () => {
    render(
      <div>
        <Tooltip text="Maria Eduarda Albuquerque Santos" cutOnly>
          <button>Maria Eduarda…</button>
        </Tooltip>
        <Tooltip text="Settings">
          <button>Cog</button>
        </Tooltip>
      </div>,
    );
    const [cut, plain] = screen.getAllByRole("tooltip", { hidden: true });
    expect(cut).toHaveAttribute("data-pop");
    expect(plain).not.toHaveAttribute("data-pop");
  });

  it("sits close on the cut name, not on its whole control, its arrow pointing at the name", () => {
    render(
      <Tooltip text="Maria Eduarda Albuquerque Santos" cutOnly>
        <button>
          <span data-testid="name">Maria Eduarda…</span> Sharing their screen
        </button>
      </Tooltip>,
    );
    const row = screen.getByRole("button");
    const name = screen.getByTestId("name");
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 90, 400, 48));
    vi.spyOn(name, "getBoundingClientRect").mockReturnValue(new DOMRect(60, 100, 160, 20));
    Object.defineProperty(name, "clientWidth", { value: 160 });
    Object.defineProperty(name, "scrollWidth", { value: 260 });
    fireEvent.pointerEnter(row, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    const tip = shown() as HTMLElement;
    // Centred on the name (60 + 160 / 2), 8 px above it; jsdom lays the tooltip out at no size.
    expect(tip.style.left).toBe("140px");
    expect(tip.style.top).toBe("92px");
    expect(tip).toHaveAttribute("data-at", "above");
    expect(tip.style.getPropertyValue("--arrow")).toBe("0px");
  });

  it("beside a list, keeps clear of the whole option, not only its cut name", () => {
    render(
      <Tooltip text="Logitech BRIO Ultra HD Pro Business Webcam" side="beside" cutOnly>
        <button>
          <span data-testid="name">Logitech BRIO…</span>
        </button>
      </Tooltip>,
    );
    const option = screen.getByRole("button");
    const name = screen.getByTestId("name");
    vi.spyOn(option, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 400, 250, 30));
    vi.spyOn(name, "getBoundingClientRect").mockReturnValue(new DOMRect(112, 405, 200, 20));
    Object.defineProperty(name, "clientWidth", { value: 200 });
    Object.defineProperty(name, "scrollWidth", { value: 300 });
    fireEvent.pointerEnter(option, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    // Right of the option (100 + 250 + 10), level with it.
    expect((shown() as HTMLElement).style.left).toBe("360px");
    expect((shown() as HTMLElement).style.top).toBe("415px");
  });

  it("has nothing to say without text", () => {
    const { camera } = setup({ text: undefined });
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    expect(shown()).toBeNull();
    expect(camera).not.toHaveAccessibleDescription();
  });

  it("leaves what I opened open", () => {
    vi.useFakeTimers();
    const close = vi.fn();
    floatingStore.add({ kind: "opened", close, area: () => null });
    const { camera } = setup();
    fireEvent.pointerEnter(camera, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(TIP_REST_MS));
    expect(shown()).not.toBeNull();
    expect(close).not.toHaveBeenCalled();
  });
});
