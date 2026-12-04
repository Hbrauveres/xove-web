import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ProfileCommentsActs } from "./profile-comments-acts.component";

const acts = (props: Partial<Parameters<typeof ProfileCommentsActs>[0]> = {}) =>
  render(<ProfileCommentsActs canTurn={false} on writing={false} onTurn={vi.fn()} onWrite={vi.fn()} {...props} />);

it("offers Leave a comment while they're on and no box is open; the switch only to the owner", () => {
  acts();
  expect(screen.getByRole("button", { name: "Leave a comment" })).toBeInTheDocument();
  expect(screen.queryByRole("switch")).not.toBeInTheDocument();
});

it("hides Leave a comment while writing or when they're off", () => {
  const { unmount } = acts({ writing: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
  unmount();
  acts({ on: false, canTurn: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
  expect(screen.getByRole("switch", { name: "On" })).not.toBeChecked();
});
