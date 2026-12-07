import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { ProfileComment as Comment } from "@services/xove-api-service";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "../../../../testing/factories/cut-name.factory";
import { ProfileComment } from "./profile-comment.component";

const comment = (overrides: Partial<Comment> = {}): Comment => ({
  code: "C0000001",
  author: "P0000002",
  name: "Gabriela",
  picture: null,
  text: "<b>Same</b> time\nnext week?",
  at: new Date().toISOString(),
  canDelete: false,
  replies: [],
  ...overrides,
});

it("shows who wrote it, when, and its words as plain text", () => {
  render(<ProfileComment comment={comment()} onReply={() => {}} onDelete={() => {}} />);

  const shown = screen.getByRole("article", { name: "Gabriela's comment" });
  expect(shown).toHaveTextContent("just now");
  expect(shown.querySelector("p")?.textContent).toBe("<b>Same</b> time\nnext week?");
  expect(shown.querySelector("b")).toBeNull();
});

it("offers Delete only to who may, and Reply only when given", async () => {
  const onReply = vi.fn();
  const onDelete = vi.fn();
  const { rerender } = render(<ProfileComment comment={comment()} onDelete={onDelete} />);
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Reply" })).not.toBeInTheDocument();

  rerender(<ProfileComment comment={comment({ canDelete: true })} onReply={onReply} onDelete={onDelete} />);
  await userEvent.click(screen.getByRole("button", { name: "Reply" }));
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));

  expect(onReply).toHaveBeenCalled();
  expect(onDelete).toHaveBeenCalled();
});

it("says a cut author's name whole in the tooltip", () => {
  vi.useFakeTimers();
  render(<ProfileComment comment={comment({ name: LONG_NAME })} onDelete={vi.fn()} />);
  const name = screen.getByText(LONG_NAME, IN_PAGE);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
