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

it("keeps Tab inside: from its last control back to its first", () => {
  modal();
  screen.getByRole("button", { name: "Save" }).focus();
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Tab" });
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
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

it("puts its cover first, above the heading that names it", () => {
  render(
    <Modal title="Your banner" onCancel={() => {}} actions={null} cover={<img alt="The banner" src="blob:banner" />}>
      <p>Colours</p>
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "Your banner" });
  const [first] = dialog.children;
  expect(first).toContainElement(screen.getByRole("img", { name: "The banner" }));
  expect(first?.nextElementSibling).toBe(screen.getByRole("heading", { name: "Your banner" }));
});

it("can put its heading on its cover instead, still naming it", () => {
  render(
    <Modal title="Your picture" titleOnCover onCancel={() => {}} actions={null} cover={<canvas aria-label="Photo" />}>
      <p>Zoom</p>
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "Your picture" });
  const [first] = dialog.children;
  expect(first).toContainElement(screen.getByRole("heading", { name: "Your picture" }));
  expect(screen.getAllByRole("heading")).toHaveLength(1);
});

it("asks its holder on a click outside only when told to, and never on a click inside", () => {
  const onCancel = vi.fn();
  render(
    <Modal title="Your banner" onCancel={onCancel} actions={null} closeOutside>
      <p>Colours</p>
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "Your banner" });
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 300));
  fireEvent.click(screen.getByText("Colours"), { clientX: 5, clientY: 5 });
  fireEvent.click(dialog, { clientX: 200, clientY: 200 });
  expect(onCancel).not.toHaveBeenCalled();
  fireEvent.click(dialog, { clientX: 5, clientY: 5 });
  expect(onCancel).toHaveBeenCalledOnce();
});

it("as a card, holds a whole card of its own, named by its title, with nothing of its own drawn round it", () => {
  const onCancel = vi.fn();
  render(
    <Modal size="card" title="Your picture" onCancel={onCancel} closeOutside>
      <section>
        <h2>Your picture</h2>
        <button type="button">Save</button>
      </section>
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "Your picture" });

  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(dialog.querySelector("[class*='actions']")).toBeNull();
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  expect(onCancel).toHaveBeenCalledOnce();
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 300));
  fireEvent.click(dialog, { clientX: 5, clientY: 5 });
  expect(onCancel).toHaveBeenCalledTimes(2);
});
