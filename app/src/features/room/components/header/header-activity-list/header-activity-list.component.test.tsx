import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { onFakeClock } from "../../../../../testing/factories/clock.factory";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";
import type { ActivityEvent, Friend } from "../../../types/room-view.types";
import { HeaderActivityList } from "./header-activity-list.component";

const people = (): Friend[] => [
  { id: "P0000099", name: "Henrique", hue: 210, online: true },
  { id: "P0000003", name: "Ana", hue: 300, online: true },
  { id: "P0000007", name: "Bruno", hue: 210, online: true },
  { id: "P0000009", name: "Diego", hue: 90, online: true },
];
const ev = (
  id: string,
  kind: ActivityEvent["kind"],
  actorId: string,
  minutesAgo: number,
  stream?: "screen" | "camera",
): ActivityEvent => ({
  id,
  kind,
  actorId,
  at: Date.now() - minutesAgo * 60_000,
  ...(stream ? { stream } : {}),
});
const events = (): ActivityEvent[] => [
  ev("1", "joined", "P0000099", 15),
  ev("2", "started", "P0000007", 13, "screen"),
  ev("3", "joined", "P0000009", 9),
  ev("4", "started", "P0000007", 6, "camera"),
  ev("5", "started", "P0000003", 2, "screen"),
  ev("6", "stopped", "P0000009", 1, "screen"),
  ev("7", "left", "P0000009", 1),
  ev("8", "reconnected", "P0000099", 0),
];

function setup(watching: { personId: string; kind: "screen" | "camera" } | null = null) {
  // A fixed clock: "13 min" is the same whenever the test runs.
  const user = onFakeClock();
  const onWatch = vi.fn();
  const onOpenMyProfile = vi.fn();
  render(
    <HeaderActivityList
      events={events()}
      people={people()}
      meId="P0000099"
      unseen={new Set(["8", "7"])}
      // Bruno's screen and camera and Ana's screen are live; Diego's ended.
      isLive={(personId, kind) =>
        ["P0000007|screen", "P0000007|camera", "P0000003|screen"].includes(`${personId}|${kind}`)
      }
      watching={watching}
      onWatch={onWatch}
      onOpenMyProfile={onOpenMyProfile}
    />,
  );
  return { onWatch, onOpenMyProfile, user };
}

describe("the activity list", () => {
  it("lists every kind of event, newest first", () => {
    setup();
    const items = within(screen.getByRole("list"))
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(
      items.map((t) =>
        t
          ?.replace(/ (\d+ min|now)$/, "")
          .replace(/ (WATCH|Watching)$/, "")
          .trim(),
      ),
    ).toEqual([
      "Reconnected",
      "Diego left",
      "Diego stopped sharing",
      "Ana started sharing",
      "Bruno turned on their camera",
      "Diego joined",
      "Bruno started sharing",
      "You joined",
    ]);
  });

  it("highlights the events not seen yet", () => {
    setup();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("[data-unseen]") !== null).slice(0, 3)).toEqual([true, true, false]);
  });

  it("lets a live stream's event put it on the stage", async () => {
    const { onWatch, user } = setup();

    await user.click(screen.getByRole("button", { name: "Bruno turned on their camera, 6 min: watch" }));
    expect(onWatch).toHaveBeenCalledWith("P0000007", "camera");
    await user.click(screen.getByRole("button", { name: "Ana started sharing, 2 min: watch" }));
    expect(onWatch).toHaveBeenLastCalledWith("P0000003", "screen");
  });

  it("marks the stream being watched, and leaves ended streams and people events as text", () => {
    setup({ personId: "P0000007", kind: "screen" });

    const watched = screen.getByRole("button", { name: "Bruno started sharing: watching" });
    expect(watched).toHaveTextContent("Watching");
    expect(screen.queryByRole("button", { name: /Diego/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /joined|left|Reconnected/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("says when someone turns their camera off", () => {
    onFakeClock();
    render(
      <HeaderActivityList
        events={[ev("1", "stopped", "P0000007", 1, "camera")]}
        people={people()}
        meId="P0000099"
        unseen={new Set()}
        isLive={() => false}
        watching={null}
        onWatch={vi.fn()}
        onOpenMyProfile={vi.fn()}
      />,
    );
    expect(screen.getByRole("listitem")).toHaveTextContent(/^Bruno turned off their camera/);
  });

  it("opens my profile from a comment's notice", async () => {
    const onOpenMyProfile = vi.fn();
    const user = onFakeClock();
    render(
      <HeaderActivityList
        events={[ev("9", "comment", "P0000003", 0)]}
        people={people()}
        meId="P0000099"
        unseen={new Set()}
        isLive={() => false}
        watching={null}
        onWatch={vi.fn()}
        onOpenMyProfile={onOpenMyProfile}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: (name) => name.includes("commented on your profile") && name.endsWith(": open your profile"),
      }),
    );

    expect(onOpenMyProfile).toHaveBeenCalled();
  });
});

it("caps a long name inside its sentence, whole in its tooltip", () => {
  vi.useFakeTimers();
  render(
    <HeaderActivityList
      events={[ev("1", "joined", "P0000005", 1)]}
      people={[{ id: "P0000005", name: LONG_NAME, hue: 5, online: true }]}
      meId="P0000099"
      unseen={new Set()}
      isLive={() => false}
      watching={null}
      onWatch={vi.fn()}
      onOpenMyProfile={vi.fn()}
    />,
  );
  const name = screen.getByText(LONG_NAME, IN_PAGE);
  expect(name.closest("li")).toHaveTextContent(`${LONG_NAME} joined`);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("says a long name whole when the keyboard reaches its row, where the row is a button", async () => {
  const user = onFakeClock();
  render(
    <HeaderActivityList
      events={[ev("1", "started", "P0000005", 1, "screen")]}
      people={[{ id: "P0000005", name: LONG_NAME, hue: 5, online: true }]}
      meId="P0000099"
      unseen={new Set()}
      isLive={() => true}
      watching={null}
      onWatch={vi.fn()}
      onOpenMyProfile={vi.fn()}
    />,
  );
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  await user.tab();
  expect(screen.getByRole("button")).toHaveFocus();
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
