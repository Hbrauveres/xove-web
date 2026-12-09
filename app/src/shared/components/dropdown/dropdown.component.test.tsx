import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { PanelSection } from "@shared/components/panel-section";
import { Dropdown } from "./dropdown.component";

/** A button with its dropdown, as the header uses them. */
function Trigger({ name, role = "dialog" }: { name: string; role?: "dialog" | "menu" }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div ref={anchor}>
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {name}
      </button>
      <Dropdown open={open} label={`${name} panel`} role={role} anchor={anchor} onClose={() => setOpen(false)}>
        <PanelSection>
          {role === "menu" ? (
            <>
              <button type="button" role="menuitem">
                First
              </button>
              <button type="button" role="menuitem">
                Second
              </button>
            </>
          ) : (
            <p>Inside {name}</p>
          )}
        </PanelSection>
        <PanelSection scroll>
          <p>More of {name}</p>
        </PanelSection>
      </Dropdown>
    </div>
  );
}

const panel = (name: string) => screen.queryByRole("dialog", { name: `${name} panel` });

describe("dropdown", () => {
  it("opens as a named panel of sections, and closes with Escape, the focus back on its button", async () => {
    const user = onFakeClock();
    render(<Trigger name="People" />);

    await user.click(screen.getByRole("button", { name: "People" }));
    expect(panel("People")).toBeInTheDocument();
    expect(screen.getByText("Inside People")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(panel("People")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "People" })).toHaveFocus();
  });

  it("closes on a click outside, not on a click inside", async () => {
    const user = onFakeClock();
    render(
      <>
        <Trigger name="People" />
        <button type="button">Elsewhere</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "People" }));

    fireEvent.pointerDown(screen.getByText("Inside People"));
    expect(panel("People")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("button", { name: "Elsewhere" }));

    await waitFor(() => expect(panel("People")).not.toBeInTheDocument());
  });

  it("keeps only one open at a time", async () => {
    const user = onFakeClock();
    render(
      <>
        <Trigger name="People" />
        <Trigger name="Activity" />
      </>,
    );

    await user.click(screen.getByRole("button", { name: "People" }));
    await user.click(screen.getByRole("button", { name: "Activity" }));

    expect(panel("Activity")).toBeInTheDocument();
    await waitFor(() => expect(panel("People")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "People" })).toHaveAttribute("aria-expanded", "false");
  });

  it("as a menu: opens on its first item and moves with the arrow keys", async () => {
    const user = onFakeClock();
    render(<Trigger name="Account" role="menu" />);

    await user.click(screen.getByRole("button", { name: "Account" }));

    expect(screen.getByRole("menu", { name: "Account panel" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "First" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Second" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "First" })).toHaveFocus();
  });

  it("unrolls by its height and rolls back up the same way, never by a fade or clip that stops its blur", async () => {
    const user = onFakeClock();
    render(<Trigger name="People" />);

    await user.click(screen.getByRole("button", { name: "People" }));
    const opened = panel("People")!;
    // jsdom drops grid-template-rows from inline styles; data-rolled follows the same state.
    await waitFor(() => expect(opened).toHaveAttribute("data-rolled", "out"));
    expect(opened.style.opacity).toBe("");
    expect(opened.style.clipPath).toBe("");

    await user.click(screen.getByRole("button", { name: "People" }));
    expect(opened).toHaveAttribute("data-rolled", "up");
    await waitFor(() => expect(panel("People")).not.toBeInTheDocument());
  });

  it("grown from its corner, its width follows the roll as its height does, its content at its full width", async () => {
    const user = onFakeClock();
    function Corner() {
      const [open, setOpen] = useState(false);
      const anchor = useRef<HTMLDivElement>(null);
      return (
        <div ref={anchor}>
          <button type="button" onClick={() => setOpen(!open)}>
            Bell
          </button>
          <Dropdown
            open={open}
            label="Bell panel"
            anchor={anchor}
            onClose={() => setOpen(false)}
            width={400}
            grow="corner"
          >
            <PanelSection>
              <p>Inside</p>
            </PanelSection>
          </Dropdown>
        </div>
      );
    }
    render(<Corner />);
    await user.click(screen.getByRole("button", { name: "Bell" }));
    const shown = panel("Bell")!;
    await waitFor(() => expect(shown).toHaveAttribute("data-rolled", "out"));
    expect(shown.style.gridTemplateColumns).toBe("1fr");
    expect(shown.style.gridTemplateRows).toBe("1fr");
    expect(shown).toHaveAttribute("data-grow", "corner");
    // The content keeps the whole width while the glass grows around it: the rows never reflow.
    expect(screen.getByText("Inside").closest("[data-corner-content]")).toHaveStyle({ width: "400px" });

    await user.click(screen.getByRole("button", { name: "Bell" }));
    expect(shown.style.gridTemplateColumns).toBe("0fr");
  });

  it("unrolled down, as by default, its width never moves", async () => {
    const user = onFakeClock();
    render(<Trigger name="People" />);
    await user.click(screen.getByRole("button", { name: "People" }));
    await waitFor(() => expect(panel("People")).toHaveAttribute("data-rolled", "out"));
    expect(panel("People")!.style.gridTemplateColumns).toBe("");
    expect(panel("People")!.querySelector("[data-corner-content]")).toBeNull();
  });
});
