import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CLOSED_CHECK_MS, signInWindow } from "@services/sign-in-window-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { installFakeWindows } from "@testing/fakes/sign-in-window.fake";
import { renderApp } from "@testing/factories/app-render.factory";

describe("useSwitchAccount", () => {
  it("a failure in Google's window signs the person out, to the landing page", async () => {
    installFakeApi({ me: aUser({ status: "NONE" }) });
    installFakeWindows();
    renderApp("/request-access");
    await userEvent.setup().click(await screen.findByRole("button", { name: "Use another account" }));
    await screen.findByRole("dialog");

    act(() => signInWindow.tell({ kind: "failed", error: "login-failed" }));

    expect(await screen.findByText("Got an invite? Start streaming now!")).toBeInTheDocument();
  });

  it("the window closed by the person leaves them signed out, on the landing page", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    installFakeApi({ me: aUser({ status: "NONE" }) });
    const browser = installFakeWindows();
    renderApp("/request-access");
    await userEvent.setup().click(await screen.findByRole("button", { name: "Use another account" }));
    await screen.findByRole("dialog");

    browser.closeByPerson();
    await act(() => vi.advanceTimersByTimeAsync(CLOSED_CHECK_MS));

    expect(await screen.findByText("Got an invite? Start streaming now!")).toBeInTheDocument();
  });
});
