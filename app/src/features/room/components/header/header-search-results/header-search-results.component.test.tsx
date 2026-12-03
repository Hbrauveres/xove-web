import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { HeaderSearchResults } from "./header-search-results.component";

const results = () => [
  { code: "K7Q4M2XP", name: "Marina", picture: null },
  { code: "Q3RA7HXN", name: "Marina", picture: null },
];

it("tells two people with the same name apart by their codes, and opens the one pressed", async () => {
  const onPick = vi.fn();
  render(<HeaderSearchResults id="r" search={{ status: "done", text: "mar", results: results() }} onPick={onPick} />);

  expect(screen.getByText('2 people named "mar"')).toBeInTheDocument();
  const second = screen.getByRole("button", { name: "Marina, Q3RA-7HXN" });
  await userEvent.click(second);

  expect(onPick).toHaveBeenCalledWith("Q3RA7HXN", second);
});

it("says why nothing was found, or what went wrong", () => {
  const { rerender } = render(
    <HeaderSearchResults id="r" search={{ status: "done", text: "K7Q4", results: [] }} onPick={vi.fn()} />,
  );
  expect(screen.getByText('No one called "K7Q4". A code has 8 characters.')).toBeInTheDocument();

  rerender(
    <HeaderSearchResults id="r" search={{ status: "failed", message: "Too many searches." }} onPick={vi.fn()} />,
  );
  expect(screen.getByText("Too many searches.")).toBeInTheDocument();
});
