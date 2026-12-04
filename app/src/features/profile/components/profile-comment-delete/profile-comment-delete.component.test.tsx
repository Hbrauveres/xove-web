import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileCommentDelete } from "./profile-comment-delete.component";

it("deletes only when confirmed", async () => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(<ProfileCommentDelete replies={1} onConfirm={onConfirm} onCancel={onCancel} />);

  expect(screen.getByRole("dialog", { name: "Delete this comment?" })).toHaveTextContent("with its reply");
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onConfirm).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onConfirm).toHaveBeenCalled();
});
