import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { COMMENTS_SWITCH, OPTIONS_LABEL } from "./constants/profile-comments-acts.constants";
import { ProfileCommentsActs } from "./profile-comments-acts.component";

const acts = (props: Partial<Parameters<typeof ProfileCommentsActs>[0]> = {}) =>
  render(<ProfileCommentsActs canTurn={false} on writing={false} onTurn={vi.fn()} onWrite={vi.fn()} {...props} />);

it("offers Leave a comment while they're on and no box is open; the options only to the owner", () => {
  acts();
  expect(screen.getByRole("button", { name: "Leave a comment" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: OPTIONS_LABEL })).not.toBeInTheDocument();
  expect(screen.queryByRole("switch")).not.toBeInTheDocument();
});

it("hides Leave a comment while writing or when they're off", () => {
  const { unmount } = acts({ writing: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
  unmount();
  acts({ on: false, canTurn: true });
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
});

it("opens a menu with one switch row, Comments, on while they're on", async () => {
  acts({ canTurn: true });

  await userEvent.click(screen.getByRole("button", { name: OPTIONS_LABEL }));

  const menu = screen.getByRole("dialog", { name: OPTIONS_LABEL });
  expect(within(menu).getAllByRole("switch")).toHaveLength(1);
  expect(within(menu).getByRole("switch", { name: COMMENTS_SWITCH })).toBeChecked();
  expect(menu.querySelector("[data-icon]")).toHaveAttribute("data-icon", "comment");
});

it("turns them off with the switch, staying open; off, the switch is off and its bubble crossed", async () => {
  const onTurn = vi.fn();
  const { rerender } = acts({ canTurn: true, onTurn });
  await userEvent.click(screen.getByRole("button", { name: OPTIONS_LABEL }));

  await userEvent.click(screen.getByRole("switch", { name: COMMENTS_SWITCH }));
  rerender(<ProfileCommentsActs canTurn on={false} writing={false} onTurn={onTurn} onWrite={vi.fn()} />);

  expect(onTurn).toHaveBeenCalledTimes(1);
  const menu = screen.getByRole("dialog", { name: OPTIONS_LABEL });
  expect(within(menu).getByRole("switch", { name: COMMENTS_SWITCH })).not.toBeChecked();
  expect(menu.querySelector("[data-icon]")).toHaveAttribute("data-icon", "comment-off");
});

it("closes on Esc, a press outside it, or its button", async () => {
  acts({ canTurn: true });
  const button = screen.getByRole("button", { name: OPTIONS_LABEL });
  const gone = () =>
    waitFor(() => expect(screen.queryByRole("dialog", { name: OPTIONS_LABEL })).not.toBeInTheDocument());

  await userEvent.click(button);
  await userEvent.keyboard("{Escape}");
  await gone();
  await userEvent.click(button);
  await userEvent.click(document.body);
  await gone();
  await userEvent.click(button);
  await userEvent.click(button);
  await gone();
});
