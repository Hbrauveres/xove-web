import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import { EntryCardFoot } from "./entry-card-foot.component";

it("leads to a page", () => {
  render(
    <MemoryRouter>
      <EntryCardFoot question="New to Xovê?" action={{ label: "Create an account", to: "/create-account" }} />
    </MemoryRouter>,
  );
  expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/create-account");
});

it("or acts, as a button", () => {
  const onClick = vi.fn();
  render(<EntryCardFoot question="Not you?" action={{ label: "Use another account", onClick }} centred />);
  fireEvent.click(screen.getByRole("button", { name: "Use another account" }));
  expect(onClick).toHaveBeenCalledOnce();
});
