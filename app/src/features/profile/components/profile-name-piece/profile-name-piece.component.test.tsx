import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import type { PieceEdit } from "../../types/my-profile.types";
import { ProfileNamePiece } from "./profile-name-piece.component";

const mine = () => ({ profile: aProfile({ name: "Veres" }), nameChangesLeft: 3, nextNameChangeAt: null });
const editing = (open: PieceEdit["open"]): PieceEdit => ({
  open,
  text: "Veres",
  setText: vi.fn(),
  saving: false,
  error: null,
  canSave: true,
  edit: vi.fn(),
  cancel: vi.fn(),
  save: vi.fn().mockResolvedValue(undefined),
});

it("opens the name from its pencil, and its ✓ saves it", async () => {
  const atRest = editing(null);
  const { rerender } = render(<ProfileNamePiece mine={mine()} shown={<h1>Veres</h1>} edit={atRest} />);
  await userEvent.click(screen.getByRole("button", { name: "Edit your name" }));
  expect(atRest.edit).toHaveBeenCalledWith("name");

  const open = editing("name");
  rerender(<ProfileNamePiece mine={mine()} shown={<h1>Veres</h1>} edit={open} />);
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Veres");
  await userEvent.click(screen.getByRole("button", { name: "Save your name" }));
  expect(open.save).toHaveBeenCalled();
});
