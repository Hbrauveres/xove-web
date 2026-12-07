import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileImageActions } from "./profile-image-actions.component";

const actions = (over: Partial<Parameters<typeof ProfileImageActions>[0]> = {}) => {
  const calls = { onChange: vi.fn(), onRemove: vi.fn(), onCancel: vi.fn(), onSave: vi.fn() };
  render(<ProfileImageActions kind="picture" canSave busy={false} {...calls} {...over} />);
  return calls;
};

it("does each thing it names", async () => {
  const calls = actions();

  await userEvent.click(screen.getByRole("button", { name: "Change" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove your picture" }));
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(calls.onChange).toHaveBeenCalledTimes(1);
  expect(calls.onRemove).toHaveBeenCalledTimes(1);
  expect(calls.onCancel).toHaveBeenCalledTimes(1);
  expect(calls.onSave).toHaveBeenCalledTimes(1);
});

it("greys Save until something changed, and while saving", () => {
  const { rerender } = render(
    <ProfileImageActions
      kind="banner"
      canSave={false}
      busy={false}
      onChange={vi.fn()}
      onCancel={vi.fn()}
      onSave={vi.fn()}
    />,
  );
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  rerender(<ProfileImageActions kind="banner" canSave busy onChange={vi.fn()} onCancel={vi.fn()} onSave={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
});

it("has no trash when there's nothing to remove", () => {
  actions({ onRemove: undefined });

  expect(screen.queryByRole("button", { name: "Remove your picture" })).toBeNull();
});
