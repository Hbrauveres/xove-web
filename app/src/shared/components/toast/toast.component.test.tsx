import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Toast } from "./toast.component";
import { TOAST_MS, toastStore } from "@shared/stores/toast-store";

beforeEach(() => vi.useFakeTimers());

const pill = () => screen.getByRole("status");

describe("the toast", () => {
  it("is an empty live region until there's something to say", () => {
    render(<Toast />);
    expect(pill()).toBeEmptyDOMElement();
    expect(pill()).toHaveAttribute("aria-live", "polite");
    expect(pill()).not.toHaveAttribute("data-show");
  });

  it("says a message with its icon, and fades out by itself after 3 s", () => {
    render(<Toast />);
    act(() => toastStore.show("This browser can't share a screen", <svg data-icon="screen-off" />));
    expect(pill()).toHaveTextContent("This browser can't share a screen");
    expect(pill()).toHaveAttribute("data-show");
    expect(pill().querySelector('svg[data-icon="screen-off"]')).not.toBeNull();

    act(() => vi.advanceTimersByTime(TOAST_MS - 1));
    expect(pill()).toHaveAttribute("data-show");
    act(() => vi.advanceTimersByTime(1));
    expect(pill()).not.toHaveAttribute("data-show");
    // Drawn while it fades, then gone.
    expect(pill()).toHaveTextContent("This browser can't share a screen");
    act(() => vi.advanceTimersByTime(300));
    expect(pill()).toBeEmptyDOMElement();
  });

  it("shows one at a time: a new message replaces it and starts the 3 s over", () => {
    render(<Toast />);
    act(() => toastStore.show("First"));
    act(() => vi.advanceTimersByTime(2000));
    act(() => toastStore.show("Second"));
    expect(pill()).toHaveTextContent("Second");
    expect(pill()).not.toHaveTextContent("First");
    act(() => vi.advanceTimersByTime(2000));
    expect(pill()).toHaveAttribute("data-show");
    act(() => vi.advanceTimersByTime(1000));
    expect(pill()).not.toHaveAttribute("data-show");
  });

  it("over a box, it's drawn in the page over everything, inside that box's edges", () => {
    const player = document.createElement("div");
    player.getBoundingClientRect = () => DOMRect.fromRect({ x: 200, y: 60, width: 880, height: 500 });
    document.body.append(player);
    const held = { current: player };
    render(
      <div data-testid="holder">
        <Toast over={held} />
      </div>,
    );
    act(() => toastStore.show("Copied Marina's code P000-0002"));

    expect(pill().parentElement).toBe(document.body);
    expect(screen.getByTestId("holder")).toBeEmptyDOMElement();
    expect(pill().style.top).toBe("calc(60px + var(--space-3))");
    player.remove();
  });
});
