import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { PieceEdit } from "../../types/my-profile.types";
import { ProfileAboutPiece } from "./profile-about-piece.component";

const editing = (open: PieceEdit["open"] = null): PieceEdit => ({
  open,
  text: "",
  setText: vi.fn(),
  saving: false,
  error: null,
  canSave: true,
  edit: vi.fn(),
  cancel: vi.fn(),
  save: vi.fn(),
});

it("with none yet, is a box whose pill opens About", async () => {
  const edit = editing();
  render(<ProfileAboutPiece shown={null} edit={edit} />);

  await userEvent.click(screen.getByRole("button", { name: "Add a line" }));
  expect(edit.edit).toHaveBeenCalledWith("about");
});

it("opened, is its field even while empty", () => {
  render(<ProfileAboutPiece shown={null} edit={editing("about")} />);

  expect(screen.getByRole("textbox", { name: "About you" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Save About" })).toBeInTheDocument();
});
