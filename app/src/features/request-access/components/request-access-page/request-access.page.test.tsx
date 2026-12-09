import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { installFakeWindows } from "../../../../testing/fakes/sign-in-window.fake";
import { renderApp } from "../../../../testing/factories/app-render.factory";

describe("the request access page", () => {
  it("shows the drawn mark and who is signed in", async () => {
    installFakeApi({ me: aUser({ email: "bruno@example.com" }) });
    renderApp("/request-access");

    expect(await screen.findByText("bruno@example.com")).toBeInTheDocument();
    expect(screen.getByText("Signed in as")).toBeInTheDocument();
    expect(screen.getByLabelText("Xovê")).toBeInTheDocument();
    expect(screen.queryByText(/xovê/)).not.toBeInTheDocument();
  });

  it("asks, then waits once the request went", async () => {
    installFakeApi({ me: aUser({ status: "NONE" }) });
    renderApp("/request-access");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "Request access" }));

    expect(await screen.findByRole("heading", { name: "Request sent" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Waiting for approval");
  });

  it("moves a waiting person into the room the moment they're approved, without asking again", async () => {
    const server = installFakeApi({ me: aUser({ status: "PENDING" }) });
    renderApp("/request-access");
    expect(await screen.findByRole("heading", { name: "Request sent" })).toBeInTheDocument();
    const asked = server.calls.filter((c) => c.path === "/api/me").length;

    server.me = aUser({ status: "MEMBER" });
    act(() => server.tell());

    expect(await screen.findByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
    expect(server.calls.filter((c) => c.path === "/api/me")).toHaveLength(asked);
  });

  it("uses another account: opens Google's chooser in its window", async () => {
    installFakeApi({ me: aUser({ email: "bruno@example.com" }) });
    const browser = installFakeWindows();
    renderApp("/request-access");

    await userEvent.setup().click(await screen.findByRole("button", { name: "Use another account" }));

    expect(await screen.findByRole("dialog", { name: "Waiting for Google" })).toBeInTheDocument();
    expect(browser.current?.url).toContain("choose=1");
  });
});
