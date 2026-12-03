import { MemoryRouter } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { toastStore } from "@shared/stores/toast-store";
import { ProfileActions } from "./profile-actions.component";

it("copies someone's code and shows it in the toast", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  render(<ProfileActions name="Marina" code="K7Q4M2XP" mine={false} />);

  await userEvent.click(screen.getByRole("button", { name: "Copy profile code" }));

  expect(writeText).toHaveBeenCalledWith("K7Q4-M2XP");
  expect(toastStore.current()?.text).toBe("Copied Marina's code K7Q4-M2XP");
});

it("opens someone's page in a new tab, so the room stays", () => {
  render(<ProfileActions name="Marina" code="K7Q4M2XP" mine={false} />);

  const open = screen.getByRole("link", { name: "Open Marina's profile" });
  expect(open).toHaveAttribute("href", "/u/K7Q4M2XP");
  expect(open).toHaveAttribute("target", "_blank");
  expect(screen.queryByRole("link", { name: "Edit your profile" })).not.toBeInTheDocument();
});

it("on my own, edits instead: on my page in place, elsewhere on my page", async () => {
  const onEdit = vi.fn();
  const { rerender } = render(<ProfileActions name="Veres" code="K7Q4M2XP" mine />);
  expect(screen.getByRole("link", { name: "Edit your profile" })).toHaveAttribute("href", "/profile?edit");
  expect(screen.queryByRole("link", { name: /Open/ })).not.toBeInTheDocument();

  rerender(<ProfileActions name="Veres" code="K7Q4M2XP" mine onPage onEdit={onEdit} />);
  await userEvent.click(screen.getByRole("button", { name: "Edit profile" }));

  expect(onEdit).toHaveBeenCalled();
});

it("on a page, says its acts in words, with no way to the page it's on", () => {
  render(
    <MemoryRouter>
      <ProfileActions name="Marina" code="K7Q4M2XP" mine={false} onPage />
    </MemoryRouter>,
  );

  expect(screen.getByRole("button", { name: "Copy profile code" })).toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
});
