import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { IN_PAGE, LONG_NAME as LONG, laidOutCut, restOn, tipShown } from "../../../testing/factories/cut-name.factory";
import { PersonName } from "./person-name.component";

beforeEach(() => vi.useFakeTimers());

it("says the whole name, once, for the eye and for a screen reader", () => {
  render(<PersonName name={LONG} />);
  expect(screen.getByText(LONG, IN_PAGE)).not.toHaveAttribute("aria-describedby");
});

it("shows the whole name in the tooltip when the name is cut", () => {
  render(<PersonName name={LONG} />);
  const name = screen.getByText(LONG, IN_PAGE);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG);
});

it("shows no tooltip when the name fits", () => {
  render(<PersonName name="Pizza com Fruki" />);
  restOn(screen.getByText("Pizza com Fruki", IN_PAGE));
  expect(tipShown()).toBeNull();
});

it("leaves the tooltip to the control it sits in", () => {
  render(<PersonName name={LONG} tip={false} />);
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});
