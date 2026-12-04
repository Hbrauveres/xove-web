import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { ProfileComment } from "@services/xove-api-service";
import { ProfileCommentThread } from "./profile-comment-thread.component";

const aComment = (c: Partial<ProfileComment>): ProfileComment => ({
  code: "C0000001",
  author: "P0000002",
  name: "Gabriela",
  picture: null,
  text: "Friday?",
  at: new Date().toISOString(),
  canDelete: true,
  replies: [],
  ...c,
});

it("answers a reply under the first comment, and deletes the one pressed", async () => {
  const onReply = vi.fn();
  const onDelete = vi.fn();
  const answer = aComment({ code: "C0000002", name: "Marina", text: "Count me in" });
  render(
    <ProfileCommentThread
      comment={aComment({ replies: [answer] })}
      replying={false}
      onReply={onReply}
      onDelete={onDelete}
      onSendReply={vi.fn()}
      onCloseReply={vi.fn()}
    />,
  );
  const user = userEvent.setup();

  const replies = screen.getAllByRole("button", { name: /^Reply/ });
  await user.click(replies[1] as HTMLElement);
  const deletes = screen.getAllByRole("button", { name: /^Delete/ });
  await user.click(deletes[1] as HTMLElement);

  expect(onReply).toHaveBeenCalled();
  expect(onDelete).toHaveBeenCalledWith(answer);
});

it("shows the reply box under the thread, naming who's answered", () => {
  render(
    <ProfileCommentThread
      comment={aComment({})}
      replying
      onReply={vi.fn()}
      onDelete={vi.fn()}
      onSendReply={vi.fn()}
      onCloseReply={vi.fn()}
    />,
  );

  expect(screen.getByPlaceholderText("Reply to Gabriela…")).toHaveFocus();
});
