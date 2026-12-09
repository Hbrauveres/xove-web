import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { signInWindow } from "@services/sign-in-window-service";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { installFakeWindows } from "../../../../testing/fakes/sign-in-window.fake";
import { renderApp } from "../../../../testing/factories/app-render.factory";

const henrique = (more: Parameters<typeof aUser>[0] = {}) =>
  aUser({ name: "Henrique Brauveres", email: "henrique@example.com", code: "P0000999", confirm: true, ...more });

describe('"Is this you?"', () => {
  it("comes first, whichever page was opened, and shows the person's profile and Google email", async () => {
    installFakeApi({ me: henrique({ status: "MEMBER", picture: null }) });
    renderApp("/room");

    const card = await screen.findByRole("region", { name: "Is this you?" });
    expect(card).toHaveTextContent("Henrique BrauveresP000-0999Is this you?henrique@example.com");
    expect(card.querySelector("[data-initial]")).toHaveAttribute("data-initial", "HB");
    expect(screen.getByRole("img", { name: "Google" })).toBeInTheDocument();
  });

  it("Continue says it's them, then goes in", async () => {
    const server = installFakeApi({ me: henrique({ status: "NONE" }) });
    renderApp("/is-this-you");

    await userEvent.setup().click(await screen.findByRole("button", { name: "Continue as Henrique" }));

    expect(await screen.findByRole("button", { name: "Request access" })).toBeInTheDocument();
    expect(server.calls.some((c) => c.method === "POST" && c.path === "/api/me/confirm")).toBe(true);
  });

  it("Use another account opens Google's chooser in its window, the page dimmed", async () => {
    installFakeApi({ me: henrique() });
    const browser = installFakeWindows();
    renderApp("/is-this-you");

    await userEvent.setup().click(await screen.findByRole("button", { name: "Use another account" }));

    expect(await screen.findByRole("dialog", { name: "Waiting for Google" })).toBeInTheDocument();
    expect(browser.current?.url).toContain("choose=1");
  });

  it("another account picked: goes on as that person", async () => {
    const server = installFakeApi({ me: henrique() });
    installFakeWindows();
    renderApp("/is-this-you");
    await userEvent.setup().click(await screen.findByRole("button", { name: "Use another account" }));
    await screen.findByRole("dialog");

    server.me = aUser({ name: "Bruno", status: "NONE" });
    act(() => signInWindow.tell({ kind: "done" }));

    expect(await screen.findByRole("button", { name: "Request access" })).toBeInTheDocument();
  });

  it("Cancel signs the person out, to the landing page", async () => {
    const server = installFakeApi({ me: henrique() });
    installFakeWindows();
    renderApp("/is-this-you");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Use another account" }));

    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Got an invite? Start streaming now!")).toBeInTheDocument();
    expect(server.calls.some((c) => c.path === "/api/auth/logout")).toBe(true);
  });
});
