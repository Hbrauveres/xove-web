import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi, onTestFinished } from "vitest";
import { ProfilePiece } from "./profile-piece.component";

const piece = (props: Partial<Parameters<typeof ProfilePiece>[0]> = {}) => {
  const calls = { onOpen: vi.fn(), onSave: vi.fn(), onCancel: vi.fn() };
  const view = render(
    <ProfilePiece
      label="About"
      view={<p>Friday games.</p>}
      field={<textarea aria-label="About you" defaultValue="Friday games." />}
      open={false}
      canSave
      {...calls}
      {...props}
    />,
  );
  return { ...view, ...calls };
};

it("at rest shows the piece and a pencil that opens it, by click or Enter", async () => {
  const { onOpen } = piece();
  expect(screen.getByText("Friday games.")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Edit About" }));
  screen.getByRole("button", { name: "Edit About" }).focus();
  await userEvent.keyboard("{Enter}");

  expect(onOpen).toHaveBeenCalledTimes(2);
});

it("open, shows its field with a tick that saves and a cross that cancels", async () => {
  const { onSave, onCancel } = piece({ open: true });
  expect(screen.getByRole("textbox", { name: "About you" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit About" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Save About" }));
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(onSave).toHaveBeenCalledTimes(1);
  expect(onCancel).toHaveBeenCalledTimes(1);
});

it("Esc cancels, and goes no further (a layer over the room stays open)", () => {
  const outer = vi.fn();
  const { onCancel } = piece({ open: true });
  document.addEventListener("keydown", outer);
  onTestFinished(() => document.removeEventListener("keydown", outer));

  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(outer).not.toHaveBeenCalled();
});

it("a click elsewhere keeps it open with what was typed", async () => {
  const { onCancel, onSave } = piece({ open: true });
  await userEvent.type(screen.getByRole("textbox"), " Always.");

  await userEvent.click(document.body);

  expect(onCancel).not.toHaveBeenCalled();
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole("textbox")).toHaveValue("Friday games. Always.");
});

it("can't save while something stops it, and says what went wrong", () => {
  piece({ open: true, canSave: false, error: "Couldn't save. Try again." });
  expect(screen.getByRole("button", { name: "Save About" })).toBeDisabled();
  expect(screen.getByText("Couldn't save. Try again.")).toBeInTheDocument();
});

it("hands the tick and cross to a field that places them itself", () => {
  piece({
    open: true,
    field: (acts) => (
      <div data-testid="row">
        <textarea aria-label="About you" />
        {acts}
      </div>
    ),
  });

  expect(screen.getByTestId("row")).toContainElement(screen.getByRole("button", { name: "Save About" }));
});
