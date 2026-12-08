import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { floatingStore, useFloating } from "@shared/stores/floating-store";
import { useDrawerEscape } from "./use-drawer-escape.hook";

afterEach(() => floatingStore.reset());

/** A drawer with a button, an open card that takes its own Escape, and maybe a menu floating. */
function Drawer({ onFold, menu }: { onFold: () => void; menu: boolean }) {
  const onKeyDown = useDrawerEscape(onFold);
  return (
    <dialog open aria-label="Drawer" onKeyDown={onKeyDown}>
      <button type="button">in the drawer</button>
      <dialog open aria-label="Card" onKeyDown={(e) => e.key === "Escape" && e.stopPropagation()}>
        <button type="button">in a card</button>
      </dialog>
      {menu && <Menu />}
    </dialog>
  );
}

function Menu() {
  const opener = document.body.appendChild(document.createElement("button"));
  useFloating({ open: true, kind: "opened", close: () => {}, area: () => null, anchor: () => opener });
  return null;
}

function setup(menu = false) {
  const onFold = vi.fn();
  render(
    <>
      <button type="button">elsewhere</button>
      <Drawer onFold={onFold} menu={menu} />
    </>,
  );
  return { onFold };
}

describe("Escape in the drawer", () => {
  it("folds the drawer with the focus inside it", async () => {
    const { onFold } = setup();
    screen.getByRole("button", { name: "in the drawer" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onFold).toHaveBeenCalledTimes(1);
  });

  it("leaves it open with the focus elsewhere in the room", async () => {
    const { onFold } = setup();
    screen.getByRole("button", { name: "elsewhere" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onFold).not.toHaveBeenCalled();
  });

  it("lets an open card fold first", async () => {
    const { onFold } = setup();
    screen.getByRole("button", { name: "in a card" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onFold).not.toHaveBeenCalled();
  });

  it("lets anything floating close first of all", async () => {
    const { onFold } = setup(true);
    screen.getByRole("button", { name: "in the drawer" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onFold).not.toHaveBeenCalled();
  });
});
