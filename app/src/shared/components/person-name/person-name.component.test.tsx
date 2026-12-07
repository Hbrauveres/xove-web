import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { TIP_REST_MS } from "@shared/constants/floating.constants";
import { PersonName } from "./person-name.component";

beforeEach(() => vi.useFakeTimers());

const LONG = "Maria Eduarda Albuquerque Santos";
const shown = () => document.querySelector('[role="tooltip"][data-shown]');

/** The name as the browser would lay it out: `needs` px of text in `room` px. */
function sized(el: HTMLElement, needs: number, room: number) {
  Object.defineProperty(el, "scrollWidth", { value: needs });
  Object.defineProperty(el, "clientWidth", { value: room });
}

function rest(el: HTMLElement) {
  fireEvent.pointerEnter(el, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(TIP_REST_MS));
}

const nameOf = (text: string) => screen.getByText(text, { ignore: '[role="tooltip"]' });

it("says the whole name, once, for the eye and for a screen reader", () => {
  render(<PersonName name={LONG} />);
  expect(nameOf(LONG)).not.toHaveAttribute("aria-describedby");
});

it("shows the whole name in the tooltip when the name is cut", () => {
  render(<PersonName name={LONG} />);
  const name = nameOf(LONG);
  sized(name, 300, 160);
  rest(name);
  expect(shown()).toHaveTextContent(LONG);
});

it("shows no tooltip when the name fits", () => {
  render(<PersonName name="Pizza com Fruki" />);
  const name = nameOf("Pizza com Fruki");
  sized(name, 120, 160);
  rest(name);
  expect(shown()).toBeNull();
});

it("leaves the tooltip to the control it sits in", () => {
  render(<PersonName name={LONG} tip={false} />);
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});
