import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { signInWindow } from "@services/sign-in-window-service";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { installFakeWindows } from "../../../../testing/fakes/sign-in-window.fake";
import { renderApp } from "../../../../testing/factories/app-render.factory";
import { SIGN_IN_ERRORS } from "./constants/sign-in-errors.constants";

describe("Sign in and Create your account", () => {
  it("each card leads to the other", async () => {
    installFakeApi();
    renderApp("/sign-in");
    const user = userEvent.setup();

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Create an account" }));
    expect(await screen.findByRole("heading", { name: "Create your account" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("opens Google's window and dims the page, waiting, until Cancel puts it back", async () => {
    installFakeApi();
    const browser = installFakeWindows();
    renderApp("/sign-in");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "Google" }));

    expect(browser.current?.url).toContain("next=signed-in");
    expect(screen.getByRole("button", { name: "Waiting for Google…" })).toBeDisabled();
    expect(screen.getByRole("dialog", { name: "Waiting for Google" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Google" })).toBeEnabled();
    expect(browser.current?.open).toBe(false);
  });

  it("once Google signed in, asks who it is and goes on", async () => {
    const server = installFakeApi();
    installFakeWindows();
    renderApp("/create-account");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Google" }));

    server.me = aUser({ status: "NONE" });
    act(() => signInWindow.tell({ kind: "done" }));

    expect(await screen.findByRole("button", { name: "Request access" })).toBeInTheDocument();
  });

  it("says what went wrong, from the window or from the address", async () => {
    installFakeApi();
    installFakeWindows();
    const { unmount } = renderApp("/sign-in");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Google" }));

    act(() => signInWindow.tell({ kind: "failed", error: "email-not-verified" }));

    expect(screen.getByRole("alert")).toHaveTextContent(SIGN_IN_ERRORS["email-not-verified"]);
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    renderApp("/sign-in?error=login-failed");
    expect(await screen.findByRole("alert")).toHaveTextContent(SIGN_IN_ERRORS["login-failed"]);
  });
});
