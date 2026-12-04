import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileCommentsActs } from "./profile-comments-acts.component";

const acts = (props: Partial<Parameters<typeof ProfileCommentsActs>[0]> = {}) =>
  render(<ProfileCommentsActs canTurn={false} on writing={false} onTurn={vi.fn()} onWrite={vi.fn()} {...props} />);

it("offers Leave a comment while they're on and no box is open; the options only to the owner", () => {
  acts();
  expect(screen.getByRole("button", { name: "Leave a comment" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Comment options" })).not.toBeInTheDocument();
  expect(screen.queryByRole("switch")).not.toBeInTheDocument();
});

it("hides Leave a comment while writing or when they're off", () => {
  const { unmount } = acts({ writing: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
  unmount();
  acts({ on: false, canTurn: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
});

it("turns them off from the options menu, which then closes", async () => {
  const onTurn = vi.fn();
  acts({ canTurn: true, onTurn });

  await userEvent.click(screen.getByRole("button", { name: "Comment options" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Turn comments off" }));

  expect(onTurn).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByRole("menu", { name: "Comment options" })).not.toBeInTheDocument());
});

it("offers to turn them back on while they're off", async () => {
  acts({ canTurn: true, on: false });

  await userEvent.click(screen.getByRole("button", { name: "Comment options" }));

  expect(screen.getByRole("menuitem", { name: "Turn comments on" })).toBeInTheDocument();
});
