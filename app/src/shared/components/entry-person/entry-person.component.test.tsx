import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EntryPerson } from "./entry-person.component";

it("shows the round face with one initial (not a tile's two), the name and the code with its dash", () => {
  const { container } = render(<EntryPerson name="Henrique Brauveres" code="P0000999" picture={null} />);
  expect(screen.getByText("Henrique Brauveres")).toBeInTheDocument();
  expect(screen.getByText("P000-0999")).toBeInTheDocument();
  expect(container.querySelector("[data-initial]")).toHaveAttribute("data-initial", "H");
});

it("shows the picture when there is one", () => {
  const { container } = render(<EntryPerson name="Ana" code="P0000001" picture="https://example.com/a.png" />);
  expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/a.png");
  expect(screen.queryByText("A")).toBeNull();
});
