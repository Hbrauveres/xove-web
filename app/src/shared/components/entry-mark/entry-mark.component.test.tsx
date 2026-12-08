import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EntryMark } from "./entry-mark.component";

it("is read once as Xovê; lit, its glowing copy is only seen", () => {
  const { container } = render(<EntryMark lit />);
  expect(screen.getAllByRole("img", { name: "Xovê" })).toHaveLength(1);
  expect(container.querySelectorAll("svg")).toHaveLength(2);
  expect(container.querySelector('[data-effect="mark"]')).not.toBeNull();
});

it("plain, on a card, is drawn once and doesn't flicker", () => {
  const { container } = render(<EntryMark />);
  expect(container.querySelectorAll("svg")).toHaveLength(1);
  expect(container.querySelector("[data-effect]")).toBeNull();
});
