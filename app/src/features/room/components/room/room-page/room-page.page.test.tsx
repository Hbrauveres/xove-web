import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@shared/stores/auth-store";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { aUser, installFakeApi, MY_CODE, someoneSharing } from "../../../../../testing/fakes/api.fake";
import { lastRoom } from "../../../../../testing/fakes/livekit.fake";
import { clockUser, onFakeClock } from "../../../../../testing/factories/clock.factory";
import { startFrom } from "../../../../../testing/factories/stage-steps.factory";
import { RoomPage } from "./room-page.page";
const member = () => aUser({ name: "Henrique Brauveres", status: "MEMBER" });

// Every test runs on a fake, fixed clock: nothing waits in real time, and Testing Library's
// findBy and waitFor move the clock on themselves (src/testing/setup.ts).
beforeEach(() => {
  onFakeClock();
});

/** Moves the fake clock on, and lets what was waiting on it happen. */
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

/** The room on its own, over the fake API and its event stream. */
function renderRoom() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <RoomPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

// The account button's dot says the connection.
const connected = () => screen.findByRole("button", { name: /: account, connected$/ });
// The stage: the picture, and my screen and camera buttons on it.
const stage = () => screen.getByRole("region", { name: /shared screen/i });

describe("room: joining the video room", () => {
  it("says so when video isn't available, and the rest of the room still works", async () => {
    const server = installFakeApi({ me: member() });
    server.failures.set("POST /api/livekit/token", {
      status: 503,
      body: { status: 503, detail: "Video isn't set up on this server yet." },
    });
    renderRoom();

    expect(await screen.findByRole("alert")).toHaveTextContent("Video isn't set up on this server yet.");
    // The account button's dot and name say it.
    expect(screen.getByRole("button", { name: /: account, disconnected$/ })).toBeInTheDocument();
    expect(screen.getByLabelText("0 of 6 live, 6 seats open")).toBeInTheDocument();
  });

  it("lists the people connected, and notes who joins and leaves", async () => {
    installFakeApi({ me: member() });
    renderRoom();
    await connected();

    act(() => {
      lastRoom().join("P0000007", "Bruno");
    });
    // The people button counts them; its drawer names them.
    const user = clockUser();
    await user.click(screen.getByRole("button", { name: "2 people here" }));
    expect(
      within(screen.getByRole("complementary", { name: "People in this room" })).getByText("Bruno"),
    ).toBeInTheDocument();
    // The activity pill shows the latest event.
    expect(screen.getByRole("button", { name: /^Activity: Bruno joined/ })).toBeInTheDocument();

    act(() => {
      lastRoom().leave("P0000007");
    });
    expect(screen.getByRole("button", { name: "1 person here" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Activity: Bruno left/ })).toBeInTheDocument();
  });
});

describe("room: waiting for a seat", () => {
  const offered = (seconds: number) =>
    ({ status: "offered", until: new Date(Date.now() + seconds * 1000).toISOString(), seconds }) as const;

  it("waits with its place in the queue when the room is full, without joining the video", async () => {
    const server = installFakeApi({ me: member() });
    server.seat = { status: "waiting", place: 3 };
    renderRoom();

    expect(await screen.findByText(/you're number 3 in line/i)).toBeInTheDocument();
    expect(server.calls.some((c) => c.path === "/api/livekit/token")).toBe(false);

    act(() => {
      server.seat = { status: "waiting", place: 1 };
      server.tell();
    });
    expect(await screen.findByText(/you're next/i)).toBeInTheDocument();
  });

  it("lists the devices while I wait, and the page's sound unlocks with a click once I'm in", async () => {
    const list = vi.spyOn(navigator.mediaDevices, "enumerateDevices");
    const server = installFakeApi({ me: member() });
    server.seat = { status: "waiting", place: 1 };
    renderRoom();
    await screen.findByText(/you're next/i);
    expect(list).toHaveBeenCalled();

    act(() => {
      server.seat = { status: "in" };
      server.seated = true;
      server.tell();
    });
    await connected();
    fireEvent.pointerUp(document.body);
    expect(lastRoom().startAudio).toHaveBeenCalled();
  });

  it("offers the seat in a popup with a countdown, and Enter room takes it", async () => {
    const server = installFakeApi({ me: member() });
    server.seat = { status: "waiting", place: 1 };
    renderRoom();
    await screen.findByText(/you're next/i);

    act(() => {
      server.seat = offered(60);
      server.tell();
    });

    const offer = await screen.findByRole("dialog", { name: /it's your turn/i });
    expect(offer).toHaveTextContent("60 seconds");
    await waitFor(() => expect(document.title).toBe("Your turn — Xovê"));
    expect(within(offer).getByRole("button", { name: /enter room/i })).toHaveFocus();

    await clockUser().click(within(offer).getByRole("button", { name: /enter room/i }));

    await connected();
    expect(server.calls.some((c) => c.method === "POST" && c.path === "/api/room/accept")).toBe(true);
    expect(document.title).not.toBe("Your turn — Xovê");
  });

  it("leaves the queue on Cancel, and can join it again", async () => {
    const server = installFakeApi({ me: member() });
    server.seat = offered(60);
    renderRoom();
    const offer = await screen.findByRole("dialog", { name: /it's your turn/i });
    const user = clockUser();

    await user.click(within(offer).getByRole("button", { name: /cancel/i }));

    expect(await screen.findByText(/you left the queue/i)).toBeInTheDocument();
    expect(server.calls.some((c) => c.method === "POST" && c.path === "/api/room/cancel")).toBe(true);
    const asked = server.calls.filter((c) => c.path === "/api/room/enter").length;
    await pass(60_000);
    expect(server.calls.filter((c) => c.path === "/api/room/enter")).toHaveLength(asked);

    server.seat = { status: "waiting", place: 4 };
    await user.click(screen.getByRole("button", { name: /join the queue again/i }));
    expect(await screen.findByText(/you're number 4 in line/i)).toBeInTheDocument();
  });

  it("goes back to waiting when the offer runs out", async () => {
    const server = installFakeApi({ me: member() });
    server.seat = offered(1);
    renderRoom();
    await screen.findByRole("dialog", { name: /it's your turn/i });

    act(() => {
      server.seat = { status: "waiting", place: 2 };
      server.tell();
    });

    expect(await screen.findByText(/you're number 2 in line/i)).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("room: theater mode", () => {
  it("has no sidebar or old header: a logo, the activity pill, people and account up top, and the footer", async () => {
    installFakeApi({ me: member() });
    renderRoom();
    await connected();

    const header = screen.getByRole("banner");
    // The drawn mark, not the name typed as text.
    expect(within(header).getByLabelText("Xovê")).toBeInTheDocument();
    expect(within(header).queryByText(/xovê/)).not.toBeInTheDocument();
    expect(within(header).getByRole("button", { name: /^Activity/ })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: "1 person here" })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: /: account, connected$/ })).toBeInTheDocument();
    expect(screen.queryByText("xove.app")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("xovê · Made by Hbrauveres");
    for (const name of ["Buy me a coffee", "GitHub", "LinkedIn"]) expect(footer).toHaveTextContent(name);
    expect(within(footer).queryByRole("link")).not.toBeInTheDocument();
  });

  it("puts a stream from the activity list on the stage, a camera event with the camera big", async () => {
    const server = installFakeApi({ me: member() });
    renderRoom();
    await connected();
    act(() => {
      server.streams = [someoneSharing("Bruno", 7, "screen"), someoneSharing("Bruno", 7, "camera")];
      server.tell();
    });
    await screen.findByRole("heading", { name: "Bruno" });
    act(() => {
      lastRoom().join("P0000007", "Bruno");
      lastRoom().publishScreen("P0000007");
      lastRoom().publishCamera("P0000007");
    });
    const user = clockUser();

    await user.click(screen.getByRole("button", { name: /^Activity/ }));
    await user.click(screen.getByRole("button", { name: "Bruno turned on their camera, now: watch" }));

    // Camera big, screen in the small view.
    await waitFor(() => expect(stage().querySelector("[aria-roledescription='small view']")).not.toBeNull());
    expect(
      within(stage().querySelector("[aria-roledescription='small view']") as HTMLElement).getByLabelText(
        "Bruno's shared screen",
      ),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Activity" })).not.toBeInTheDocument());
  });

  it("keeps the people drawer folded until the people button opens it; its up arrow folds it back", async () => {
    installFakeApi({ me: member() });
    renderRoom();
    await connected();
    const user = clockUser();
    const button = screen.getByRole("button", { name: "1 person here" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("complementary", { name: "People in this room" })).toBeNull();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("complementary", { name: "People in this room" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Fold the people" }));
    expect(screen.queryByRole("complementary", { name: "People in this room" })).toBeNull();
    expect(button).toHaveFocus();
  });

  it("shows who watches what in the people drawer", async () => {
    const server = installFakeApi({ me: member() });
    server.streams = [someoneSharing("Bruno", 7)];
    server.watching = [{ code: "P0000003", sharerCode: "P0000007", kind: "screen", mine: false }];
    renderRoom();
    await connected();
    act(() => {
      lastRoom().join("P0000003", "Ana");
      lastRoom().join("P0000007", "Bruno");
      lastRoom().publishScreen("P0000007");
    });
    const user = clockUser();

    await user.click(screen.getByRole("button", { name: /people here/ }));

    const drawer = screen.getByRole("complementary", { name: "People in this room" });
    await waitFor(() => expect(within(drawer).getAllByRole("listitem").at(-1)).toHaveTextContent(/Watching Bruno$/));
  });
});

/** The room, connected, with a free stage (the seats box says "0 of 6 live": quicker than a heading by role). */
async function readyRoom() {
  renderRoom();
  await connected();
  await screen.findByLabelText("0 of 6 live, 6 seats open");
  return clockUser();
}

type User = ReturnType<typeof clockUser>;
/** Clicks "Share your screen": the browser's picker, and the pick is sent at once. */
async function pickScreen(user: User, button: RegExp = /share your screen/i) {
  await startFrom(user, button);
}

describe("room: watching", () => {
  it("marks the page as the room, which turns off pull-to-refresh only here", async () => {
    installFakeApi({ me: member() });
    renderRoom();

    await screen.findByRole("heading", { name: "Nobody is sharing yet" });
    expect(document.querySelector("[data-room]")).not.toBeNull();
  });

  it("picks up a new sharer from the API without reloading", async () => {
    const server = installFakeApi({ me: member() });
    renderRoom();
    await connected();

    act(() => {
      server.streams = [someoneSharing("Duda", 9)];
      server.tell();
    });

    expect(await screen.findByRole("heading", { name: "Duda" })).toBeInTheDocument();
    expect(await screen.findByText(/duda started sharing/i)).toBeInTheDocument();
  });
});

describe("room: sharing", () => {
  it("shows the API's message when starting the stream fails, and stops the video", async () => {
    const server = installFakeApi({ me: member() });
    server.failures.set("POST /api/streams", {
      status: 403,
      body: { status: 403, detail: "Members only" },
    });
    const user = await readyRoom();
    await pickScreen(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Members only");
    expect(lastRoom().localParticipant.isScreenShareEnabled).toBe(false);
  });
});

describe("room: starting from fullscreen", () => {
  /** Plays the browser putting the stage's player in fullscreen (jsdom has none). */
  function enterFullscreen() {
    const frame = stage().querySelector("[class*='frame']") as HTMLElement;
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => frame });
    act(() => {
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    return frame;
  }
  it("shows a failed start over the fullscreen player too", async () => {
    installFakeApi({ me: member() });
    const user = await readyRoom();
    const frame = enterFullscreen();
    lastRoom().localParticipant.nextPicker = "no-video";

    await pickScreen(user);

    expect(frame).toContainElement(await screen.findByRole("alert"));
  });
});

describe("room: the invite to set up my profile", () => {
  it("asks a member from before profiles, with nothing of their own, over the room once it's ready", async () => {
    const server = installFakeApi({ me: member() });
    server.profiles = [aProfile({ code: MY_CODE, name: "Henrique Brauveres", joined: "2024-01-15" })];
    renderRoom();
    await connected();

    expect(await screen.findByRole("dialog", { name: "Set up your profile" })).toHaveTextContent("Henrique Brauveres");
  });
});
