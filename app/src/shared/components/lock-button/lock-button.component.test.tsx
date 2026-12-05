import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LockButton } from "./lock-button.component";

describe("a lock button", () => {
  it("is a toggle named by what it keeps, saying whether it's locked, with the matching padlock", () => {
    const { rerender } = render(<LockButton label="Keep colour 1" locked={false} onToggle={() => undefined} />);
    const lock = screen.getByRole("button", { name: "Keep colour 1" });
    expect(lock).toHaveAttribute("aria-pressed", "false");
    expect(lock.querySelector("[data-icon]")).toHaveAttribute("data-icon", "unlock");
    rerender(<LockButton label="Keep colour 1" locked onToggle={() => undefined} />);
    expect(lock).toHaveAttribute("aria-pressed", "true");
    expect(lock.querySelector("[data-icon]")).toHaveAttribute("data-icon", "lock");
  });

  it("toggles with a click or the keyboard", async () => {
    const onToggle = vi.fn();
    render(<LockButton label="Keep this place" locked={false} onToggle={onToggle} />);
    await userEvent.click(screen.getByRole("button", { name: "Keep this place" }));
    await userEvent.keyboard(" ");
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("can't be pressed when what it keeps isn't in use", async () => {
    const onToggle = vi.fn();
    render(<LockButton label="Keep colour 3" locked={false} disabled onToggle={onToggle} />);
    await userEvent.click(screen.getByRole("button", { name: "Keep colour 3" }));
    expect(onToggle).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Keep colour 3" })).toBeDisabled();
  });
});
