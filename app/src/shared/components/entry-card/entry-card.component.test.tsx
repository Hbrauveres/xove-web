import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EntryCard } from "./entry-card.component";

it("is one named region holding its top and its words, with what's behind it outside", () => {
  render(
    <EntryCard label="Sign in" top={<i>top</i>} behind={<i>behind</i>}>
      <p>words</p>
    </EntryCard>,
  );
  const card = screen.getByRole("region", { name: "Sign in" });
  expect(card).toHaveTextContent("topwords");
  expect(card).not.toHaveTextContent("behind");
});
