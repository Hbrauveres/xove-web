import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileAccountsOrder } from "./profile-accounts-order.component";

it("at rest is Reorder, which starts ordering", async () => {
  const onStart = vi.fn();
  render(<ProfileAccountsOrder ordering={false} onStart={onStart} onEnd={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "Reorder" }));
  expect(onStart).toHaveBeenCalled();
});

it("while ordering is Done, which ends it", async () => {
  const onEnd = vi.fn();
  render(<ProfileAccountsOrder ordering onStart={vi.fn()} onEnd={onEnd} />);
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(onEnd).toHaveBeenCalled();
});
