import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { IsThisYouPerson } from "./is-this-you-person.component";

it("shows the initials without a picture, then the name and the code as people read it", () => {
  const { container } = render(<IsThisYouPerson name="Henrique Brauveres" code="P0000999" picture={null} />);
  expect(container.querySelector("[data-initial]")).toHaveAttribute("data-initial", "HB");
  expect(container).toHaveTextContent("Henrique BrauveresP000-0999");
});

it("shows the picture when there is one", () => {
  const { container } = render(<IsThisYouPerson name="Ana" code="P0000001" picture="https://example.com/a.png" />);
  expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/a.png");
  expect(screen.queryByText("A")).toBeNull();
});
