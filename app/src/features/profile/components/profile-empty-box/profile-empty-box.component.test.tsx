import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileEmptyBox } from "./profile-empty-box.component";

it("names the section, says what goes there, and its pill starts adding it", async () => {
  const onAdd = vi.fn();
  render(<ProfileEmptyBox title="Find me on" line="Where friends can find you." add="Add an account" onAdd={onAdd} />);

  expect(screen.getByRole("region", { name: "Find me on" })).toHaveAccessibleDescription("Where friends can find you.");
  await userEvent.click(screen.getByRole("button", { name: "Add an account" }));

  expect(onAdd).toHaveBeenCalledTimes(1);
});

it("without a title it's a line and its pill, under what it belongs to", () => {
  render(<ProfileEmptyBox line="A line about you." add="Add a line" onAdd={vi.fn()} />);
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(screen.getByText("A line about you.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add a line" })).toBeInTheDocument();
});
