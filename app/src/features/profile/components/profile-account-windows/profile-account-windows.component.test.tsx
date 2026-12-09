import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileAccountWindows } from "./profile-account-windows.component";

const steam = { network: "STEAM" as const, handle: "v", url: null };
const newProps = () => ({
  open: null,
  asking: null,
  taken: [],
  onClose: vi.fn(),
  onDone: vi.fn(),
  onRemove: vi.fn(),
  onKeep: vi.fn(),
});

it("opens nothing when nothing is asked", () => {
  render(<ProfileAccountWindows {...newProps()} />);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("asks before an account goes, and removes it once confirmed", async () => {
  const onRemove = vi.fn();
  render(<ProfileAccountWindows {...newProps()} asking={steam} onRemove={onRemove} />);
  expect(screen.getByText("Remove Steam?")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onRemove).toHaveBeenCalledWith(steam);
});
