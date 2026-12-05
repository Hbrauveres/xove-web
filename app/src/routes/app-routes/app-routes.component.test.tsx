import userEvent from "@testing-library/user-event";
import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { aUser, codeOf, installFakeApi } from "../../testing/fakes/api.fake";
import { lastRoom, rooms } from "../../testing/fakes/livekit-rooms.fake";
import { aProfile } from "../../testing/factories/profile.factory";
import { renderApp } from "../../testing/factories/app-render.factory";

describe("who sees which screen", () => {
  it("shows the Google sign-in to signed-out visitors", async () => {
    installFakeApi({ me: null });
    renderApp("/");

    const link = await screen.findByRole("link", { name: /continue with google/i });
    expect(link).toHaveAttribute("href", "/api/oauth2/authorization/google");
  });

  it("explains a failed sign-in", async () => {
    installFakeApi({ me: null });
    renderApp("/?error=login-failed");

    expect(await screen.findByRole("alert")).toHaveTextContent(/didn't complete/i);
  });

  it("sends signed-out visitors away from the room", async () => {
    installFakeApi({ me: null });
    renderApp("/room");

    expect(await screen.findByRole("link", { name: /continue with google/i })).toBeInTheDocument();
  });

  it("sends signed-in non-members to request access", async () => {
    installFakeApi({ me: aUser({ status: "NONE" }) });
    renderApp("/room");

    expect(await screen.findByRole("heading", { name: /you need access/i })).toBeInTheDocument();
  });

  it("takes members from the home page straight to the room", async () => {
    installFakeApi({ me: aUser({ status: "MEMBER" }) });
    renderApp("/");

    expect(await screen.findByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
  });

  it("shows the admin link only to admins", async () => {
    installFakeApi({ me: aUser({ status: "MEMBER", admin: true }), requests: [], members: [] });
    renderApp("/room");

    // Admin is in the account menu.
    await userEvent.setup().click(await screen.findByRole("button", { name: /: account/ }));
    expect(screen.getByRole("button", { name: /^admin$/i })).toBeInTheDocument();
  });

  it("keeps non-admins out of the admin page", async () => {
    installFakeApi({ me: aUser({ status: "MEMBER", admin: false }) });
    renderApp("/admin");

    expect(await screen.findByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
  });

  it("sends members away from the request-access page", async () => {
    installFakeApi({ me: aUser({ status: "MEMBER" }) });
    renderApp("/request-access");

    expect(await screen.findByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
  });
});

describe("screens over the room, and alone", () => {
  const marina = () => aProfile({ code: codeOf(7), name: "Marina", about: "Friday games." });
  const member = (admin = false) => {
    const server = installFakeApi({ me: aUser({ status: "MEMBER", admin }), members: [], requests: [] });
    server.profiles = [marina()];
    return server;
  };
  const inTheRoom = async () => {
    renderApp("/room");
    await screen.findByRole("button", { name: /(people|person) here/i });
    return lastRoom();
  };
  const searchFor = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
    await user.type(screen.getByRole("searchbox", { name: "Find someone by name or code" }), text);
    await user.click(await screen.findByRole("button", { name: /^Marina/ }));
  };

  it("opens a profile from the search as a layer over the room, which stays connected, and back closes it", async () => {
    member();
    const video = await inTheRoom();
    const user = userEvent.setup();

    await searchFor(user, "Marina");

    const layer = await screen.findByRole("dialog", { name: "Marina" });
    expect(await within(layer).findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
    await user.click(within(layer).getByRole("button", { name: "Back" }));

    expect(screen.queryByRole("dialog", { name: "Marina" })).not.toBeInTheDocument();
    expect(lastRoom()).toBe(video);
    expect(video.disconnected).toBe(false);
  });

  it("goes back one step at a time: a profile opened from Admin, then Admin, then the room", async () => {
    member(true);
    const video = await inTheRoom();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /: account/ }));
    await user.click(screen.getByRole("button", { name: /^admin$/i }));
    const admin = await screen.findByRole("dialog", { name: "Admin" });
    expect(admin).toBeInTheDocument();
    await searchFor(user, "Marina");
    expect(await screen.findByRole("dialog", { name: "Marina" })).toBeInTheDocument();

    fireEvent(screen.getByRole("dialog", { name: "Marina" }), new Event("cancel", { cancelable: true }));
    expect(await screen.findByRole("dialog", { name: "Admin" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(video.disconnected).toBe(false);
  });

  it("shows a profile alone from its address, under the room's header with Enter room and no back", async () => {
    member();
    renderApp(`/u/${codeOf(7)}`);

    expect(await screen.findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enter room" })).toHaveAttribute("href", "/room");
    expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /(people|person) here/i })).not.toBeInTheDocument();
    expect(rooms).toHaveLength(0);
  });

  it("opens mine at /u/<my code> from the old /profile, editable", async () => {
    member();
    renderApp("/profile");

    expect(await screen.findByRole("button", { name: "Edit your name" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Your profile" })).toBeInTheDocument();
  });

  it("keeps non-members out of a profile", async () => {
    installFakeApi({ me: aUser({ status: "NONE" }) });
    renderApp(`/u/${codeOf(7)}`);

    expect(await screen.findByRole("heading", { name: /you need access/i })).toBeInTheDocument();
  });
});
