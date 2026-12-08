import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { PeopleWatchLine } from "./people-watch-line.component";

it("says whom they watch, the name apart; or the line alone", () => {
  const { container, rerender } = render(<PeopleWatchLine note={{ words: "Watching", name: "Rafa" }} />);
  expect(container).toHaveTextContent("Watching Rafa");
  expect(container.querySelector("[data-name]")).toHaveTextContent("Rafa");
  rerender(<PeopleWatchLine note={{ words: "Hanging around", name: null }} />);
  expect(container).toHaveTextContent(/^Hanging around$/);
});
