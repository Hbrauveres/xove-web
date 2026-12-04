import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileCommentBox } from "./profile-comment-box.component";

const box = (onSend = vi.fn().mockResolvedValue(null), onClose = vi.fn()) => {
  render(<ProfileCommentBox placeholder="Write something to Marina…" onSend={onSend} onClose={onClose} />);
  return { onSend, onClose, field: screen.getByRole("textbox", { name: "Write something to Marina…" }) };
};

it("opens ready to type, and sends only with words", async () => {
  const { onSend, field } = box();

  expect(field).toHaveFocus();
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  await userEvent.type(field, "Same time next week?");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(onSend).toHaveBeenCalledWith("Same time next week?");
  expect(field).toHaveValue("");
});

it("says why a comment was refused, and keeps the words", async () => {
  const { field } = box(vi.fn().mockResolvedValue("A comment holds up to 500 characters."));

  await userEvent.type(field, "too long");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(screen.getByRole("alert")).toHaveTextContent("A comment holds up to 500 characters.");
  expect(field).toHaveValue("too long");
});

it("closes on Escape when nothing is written", async () => {
  const { onClose, field } = box();

  await userEvent.type(field, "{Escape}");

  expect(onClose).toHaveBeenCalled();
});

it("keeps Escape to itself, so a layer around it stays open, and keeps written words", async () => {
  const outside = vi.fn();
  document.addEventListener("keydown", outside);
  const { onClose, field } = box();

  await userEvent.type(field, "half a thought{Escape}");

  expect(onClose).not.toHaveBeenCalled();
  expect(field).toHaveValue("half a thought");
  expect(
    outside.mock.calls.every(([e]) => (e as KeyboardEvent).key !== "Escape" || (e as KeyboardEvent).defaultPrevented),
  ).toBe(true);
  document.removeEventListener("keydown", outside);
});
