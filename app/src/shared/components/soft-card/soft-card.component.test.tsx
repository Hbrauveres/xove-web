import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SoftCard } from "./soft-card.component";

it("is a section named by its title, holding its count, its act and what it holds", () => {
  render(
    <SoftCard title="Comments" aside={<span>3</span>} action={<button type="button">Leave a comment</button>}>
      <p>first</p>
    </SoftCard>,
  );

  const card = screen.getByRole("region", { name: "Comments" });
  expect(card).toHaveTextContent("3");
  expect(card).toContainElement(screen.getByRole("button", { name: "Leave a comment" }));
  expect(card).toHaveTextContent("first");
});

it("says what it holds in a quiet line under its title, which describes the section", () => {
  render(
    <SoftCard title="Profile code" note="Friends find them by it.">
      <p>P000-0002</p>
    </SoftCard>,
  );

  expect(screen.getByRole("region", { name: "Profile code" })).toHaveAccessibleDescription("Friends find them by it.");
});
