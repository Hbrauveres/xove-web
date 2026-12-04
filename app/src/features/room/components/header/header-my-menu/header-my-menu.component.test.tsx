import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { ConnectionState } from "@services/livekit-service";
import type { HeaderMyMenuProps } from "./types/header-my-menu.types";
import { HeaderMyMenu } from "./header-my-menu.component";

/** Where the app is, and what lies underneath. */
function Address() {
  const location = useLocation();
  return <output aria-label="address">{`${location.pathname} ${JSON.stringify(location.state)}`}</output>;
}

function setup(props: Partial<HeaderMyMenuProps> = {}) {
  const onSignOut = vi.fn();
  const onAmbilightChange = vi.fn();
  const onClose = vi.fn();
  render(
    <MemoryRouter initialEntries={["/room"]}>
      <Address />
      <HeaderMyMenu
        open
        anchor={createRef<HTMLElement>()}
        onClose={onClose}
        me={{ id: "P0000099", name: "Henrique", hue: 210, online: true }}
        isAdmin
        connection={"connected" as ConnectionState}
        ambilight={{ on: true, brightness: 0.9 }}
        onAmbilightChange={onAmbilightChange}
        onSignOut={onSignOut}
        {...props}
      />
    </MemoryRouter>,
  );
  return {
    user: userEvent.setup(),
    onSignOut,
    onAmbilightChange,
    onClose,
    panel: screen.getByRole("dialog", { name: "Account" }),
  };
}

describe("my menu", () => {
  it("shows my name, role and connection, the ambilight, my profile, Admin and Sign out", async () => {
    const { user, onSignOut, panel } = setup();
    expect(within(panel).getByText("Henrique")).toBeInTheDocument();
    expect(within(panel).getByText("Admin", { selector: "span" })).toBeInTheDocument();
    expect(within(panel).getByText("Connected")).toBeInTheDocument();
    expect(within(panel).getByRole("switch", { name: "Ambilight" })).toBeChecked();
    expect(within(panel).getByRole("button", { name: "Admin" })).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Your profile" })).toBeInTheDocument();

    await user.click(within(panel).getByRole("button", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalled();
  });

  it("shows Admin only to admins, and Member as the role otherwise", () => {
    setup({ isAdmin: false });
    expect(screen.queryByRole("button", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByText("Member")).toBeInTheDocument();
  });

  it("opens my profile and Admin over the room, closing itself", async () => {
    const { user, onClose } = setup();

    await user.click(screen.getByRole("button", { name: "Your profile" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByRole("status", { name: "address" })).toHaveTextContent(
      '/u/P0000099 {"underneath":{"pathname":"/room"',
    );

    await user.click(screen.getByRole("button", { name: "Admin" }));
    expect(screen.getByRole("status", { name: "address" })).toHaveTextContent(
      '/admin {"underneath":{"pathname":"/room"',
    );
  });

  it("on a screen alone, leaves out the connection and the ambilight, which are the room's", () => {
    setup({ connection: undefined, ambilight: undefined, onAmbilightChange: undefined });

    expect(screen.queryByText("Connected")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Ambilight" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Your profile" })).toBeInTheDocument();
  });

  it("says the connection in words", () => {
    setup({ connection: "disconnected" });
    expect(screen.getByText("Video offline")).toBeInTheDocument();
  });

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
});
