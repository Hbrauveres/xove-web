import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileRemoveAll } from "./profile-remove-all.component";

const QUESTION = { name: "Remove all your previous names?" };

it("asks before removing, and Cancel puts the row back with nothing removed", async () => {
  const onRemoveAll = vi.fn();
  render(<ProfileRemoveAll onRemoveAll={onRemoveAll} />);
  expect(screen.queryByRole("group", QUESTION)).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));
  expect(screen.getByRole("group", QUESTION)).toHaveTextContent("They're gone for good, for everyone.");
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  expect(screen.getAllByRole("button", { name: "Remove all" })).toHaveLength(1);

  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("group", QUESTION)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Remove all" })).toHaveFocus();
  expect(onRemoveAll).not.toHaveBeenCalled();
});

it("removes them all once answered with Remove all", async () => {
  const onRemoveAll = vi.fn();
  render(<ProfileRemoveAll onRemoveAll={onRemoveAll} />);

  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));
  expect(onRemoveAll).toHaveBeenCalledTimes(1);
});
