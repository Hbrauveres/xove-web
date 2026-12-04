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
