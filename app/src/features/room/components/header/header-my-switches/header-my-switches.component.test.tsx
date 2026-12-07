import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { HeaderMySwitchesProps } from "./types/header-my-switches.types";
import { HeaderMySwitches } from "./header-my-switches.component";

function setup(props: Partial<HeaderMySwitchesProps> = {}) {
  const onAmbilightChange = vi.fn();
  const view = render(
    <HeaderMySwitches
      isAdmin
      ambilight={{ on: true, brightness: 0.9 }}
      onAmbilightChange={onAmbilightChange}
      {...props}
    />,
  );
  return { user: userEvent.setup(), onAmbilightChange, ...view };
}

describe("my menu's switches", () => {
  it("switches the ambilight and sets its brightness", async () => {
    const { user, onAmbilightChange } = setup();

    await user.click(screen.getByRole("switch", { name: "Ambilight" }));
    expect(onAmbilightChange).toHaveBeenLastCalledWith({ on: false, brightness: 0.9 });
    // Space toggles it too, from the keyboard (the test's prefs stay on, so it asks for off again).
    const calls = onAmbilightChange.mock.calls.length;
    screen.getByRole("switch", { name: "Ambilight" }).focus();
    await user.keyboard(" ");
    expect(onAmbilightChange).toHaveBeenCalledTimes(calls + 1);

    fireEvent.change(screen.getByRole("slider", { name: "Ambilight brightness" }), { target: { value: "0.85" } });
    expect(onAmbilightChange).toHaveBeenLastCalledWith({ on: true, brightness: 0.85 });
  });

  it("gives an admin the Admin view first, then the ambilight and its slider last; off until switched, then remembered", async () => {
    const { user, unmount, container } = setup();

    const order = [...container.querySelectorAll("[role=switch], [type=range]")].map((c) =>
      c.getAttribute("aria-label"),
    );
    expect(order).toEqual(["Admin view", "Ambilight", "Ambilight brightness"]);
    const adminView = screen.getByRole("switch", { name: "Admin view" });
    expect(adminView).not.toBeChecked();
    await user.click(adminView);
    expect(adminView).toBeChecked();

    unmount();
    setup();
    expect(screen.getByRole("switch", { name: "Admin view" })).toBeChecked();
  });

  it("gives a member no Admin view", () => {
    setup({ isAdmin: false });
    expect(screen.queryByRole("switch", { name: "Admin view" })).not.toBeInTheDocument();
  });

  it("on a screen alone, holds only the Admin view for an admin, and nothing for a member", () => {
    const { unmount } = setup({ ambilight: undefined, onAmbilightChange: undefined });
    expect(screen.queryByRole("switch", { name: "Ambilight" })).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Admin view" })).toBeInTheDocument();
    unmount();

    const member = setup({ isAdmin: false, ambilight: undefined, onAmbilightChange: undefined });
    expect(member.container).toBeEmptyDOMElement();
  });
});
