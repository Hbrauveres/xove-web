import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EntryLit } from "./entry-lit.component";

it("holds what it lights, read as it is", () => {
  render(
    <EntryLit beat="live">
      <span>live</span>
    </EntryLit>,
  );
  expect(screen.getByText("live")).toBeInTheDocument();
});
