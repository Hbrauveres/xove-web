import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { signInWindow } from "@services/sign-in-window-service";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { renderApp } from "../../../../testing/factories/app-render.factory";

describe("where Google's sign-in comes back to", () => {
  it("in Google's window, tells the page underneath and closes", () => {
    installFakeApi();
    vi.spyOn(signInWindow, "isThisTheWindow").mockReturnValue(true);
    const tell = vi.spyOn(signInWindow, "tell").mockImplementation(() => undefined);
    const close = vi.spyOn(signInWindow, "closeThisWindow").mockImplementation(() => undefined);

    renderApp("/signed-in?error=login-failed");

    expect(tell).toHaveBeenCalledWith({ kind: "failed", error: "login-failed" });
    expect(close).toHaveBeenCalledOnce();
  });

  it("in a tab, goes on to Sign in with the error", async () => {
    installFakeApi();
    renderApp("/signed-in?error=login-failed");
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("in a tab, signed in, goes on to where the person belongs", async () => {
    installFakeApi({ me: aUser({ status: "MEMBER" }) });
    renderApp("/signed-in");
    expect(await screen.findByRole("button", { name: "Go live" })).toBeInTheDocument();
  });
});
