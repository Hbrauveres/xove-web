import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileRemoveQuestion } from "./profile-remove-question.component";

it("asks first: Keep leaves it, Remove removes it", async () => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ProfileRemoveQuestion
      question="Remove Steam?"
      note="You can add it again any time."
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );

  expect(screen.getByRole("dialog", { name: "Remove Steam?" })).toHaveTextContent("You can add it again any time.");
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it("asks with no more to say when there's nothing to add", () => {
  render(<ProfileRemoveQuestion question="Remove your picture?" onConfirm={() => {}} onCancel={() => {}} />);

  expect(screen.getByRole("dialog", { name: "Remove your picture?" }).querySelector("p")).toBeNull();
});
