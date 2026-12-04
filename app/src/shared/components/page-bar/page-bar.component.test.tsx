import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { PageBar } from "./page-bar.component";

it("shows the drawn mark with the page's word beside it, and the way back to the room", () => {
  render(
    <MemoryRouter>
      <PageBar section="admin" />
    </MemoryRouter>,
  );
  expect(screen.getByLabelText("Xovê")).toBeInTheDocument();
  expect(screen.getByText("admin")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to the room" })).toHaveAttribute("href", "/room");
});
