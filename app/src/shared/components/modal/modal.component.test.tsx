import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Modal } from "./modal.component";

const modal = (props: { keepOpen?: boolean; onCancel?: () => void } = {}) =>
  render(
    <Modal
      title="Your banner"
      onCancel={props.onCancel ?? (() => {})}
      keepOpen={props.keepOpen}
      actions={
        <>
          <button type="button">Cancel</button>
          <button type="button">Save</button>
        </>
      }
    >
      <p>Drag to place</p>
    </Modal>,
  );

it("opens as a modal dialog named by its heading; Escape asks its holder", () => {
  const onCancel = vi.fn();
  modal({ onCancel });
  const dialog = screen.getByRole("dialog", { name: "Your banner" });

  expect(dialog).toHaveAttribute("open");
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  expect(onCancel).toHaveBeenCalled();
});

it("keeps Tab round its controls, both ways", () => {
  modal();
  const dialog = screen.getByRole("dialog");
  const cancel = screen.getByRole("button", { name: "Cancel" });
  const save = screen.getByRole("button", { name: "Save" });

  save.focus();
  fireEvent.keyDown(dialog, { key: "Tab" });
  expect(cancel).toHaveFocus();
  fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
  expect(save).toHaveFocus();
});

it("opens again when the browser closes it, if it's still wanted", () => {
  modal({ keepOpen: true });
  const dialog = screen.getByRole("dialog");

  act(() => {
    dialog.removeAttribute("open");
    fireEvent(dialog, new Event("close"));
  });
  expect(dialog).toHaveAttribute("open");
});

it("as a layer, names its screen in a bar whose back arrow and Escape both go back", () => {
  const onCancel = vi.fn();
  render(
    <Modal size="layer" title="Marina" onCancel={onCancel}>
      <p>her profile</p>
    </Modal>,
  );
  const layer = screen.getByRole("dialog", { name: "Marina" });

  expect(layer).toHaveTextContent("her profile");
  expect(layer).toHaveTextContent("Esc");
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  fireEvent(layer, new Event("cancel", { cancelable: true }));
  expect(onCancel).toHaveBeenCalledTimes(2);
});

it("as a layer, opens again if the browser closes it, until its holder takes it away", () => {
  render(
    <Modal size="layer" title="Admin" onCancel={() => {}}>
      <p>lists</p>
    </Modal>,
  );
  const layer = screen.getByRole("dialog", { name: "Admin" });

  act(() => {
    layer.removeAttribute("open");
    fireEvent(layer, new Event("close"));
  });

  expect(layer).toHaveAttribute("open");
});

it("in a layer, a window's Escape and closing are its own: the layer stays", () => {
  const onBack = vi.fn();
  const onClose = vi.fn();
  render(
    <Modal size="layer" title="Henrique" onCancel={onBack}>
      <Modal title="Your picture" onCancel={onClose} actions={<button type="button">Close</button>}>
        <p>the picture</p>
      </Modal>
    </Modal>,
  );
  const layer = screen.getByRole<HTMLDialogElement>("dialog", { name: "Henrique" });
  const popup = screen.getByRole("dialog", { name: "Your picture" });
  const reopen = vi.spyOn(layer, "showModal");

  fireEvent(popup, new Event("cancel", { cancelable: true }));
  act(() => {
    popup.removeAttribute("open");
    fireEvent(popup, new Event("close"));
  });
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onBack).not.toHaveBeenCalled();
  expect(reopen).not.toHaveBeenCalled();
});
