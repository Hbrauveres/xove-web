import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";

import type { Friend, Sharer } from "../../../types/room-view.types";
import { StageNowWatching } from "./stage-now-watching.component";
const feed = (kind: "screen" | "camera", minutesAgo: number) => ({
  kind,
  startedAt: Date.now() - minutesAgo * 60_000,
  settings: { quality: "1080p" as const, mode: "smooth" as const },
});
const bruno = (camera: boolean): Sharer => ({
  person: { id: "P0000007", name: "Bruno", hue: 210, online: true },
  isMe: false,
  since: Date.now() - 12 * 60_000 - 40_000,
  screen: feed("screen", 12),
  ...(camera ? { camera: feed("camera", 11) } : {}),
});

describe("now watching", () => {
  it("names who is on the stage, live, what they share and for how long", () => {
    render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={bruno(true)}
      />,
    );

    expect(screen.getByRole("heading", { name: "Bruno" })).toBeInTheDocument();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByText("Screen with camera")).toBeInTheDocument();
    expect(screen.getByText("12:40")).toBeInTheDocument();
  });

  it("says Screen or Camera when that's all they share", () => {
    const { rerender } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={bruno(false)}
      />,
    );
    expect(screen.getByText("Screen")).toBeInTheDocument();

    const { screen: _screen, ...cameraOnly } = bruno(true);
    rerender(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={cameraOnly}
      />,
    );
    expect(screen.getByText("Camera")).toBeInTheDocument();
  });

  it("says · voice while their voice is on, never for my own stream", () => {
    const { rerender } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={{ ...bruno(false), hasVoice: true }}
      />,
    );
    expect(screen.getByText("Screen · voice")).toBeInTheDocument();
    rerender(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={{ ...bruno(false), hasVoice: true, isMe: true }}
      />,
    );
    expect(screen.queryByText(/voice/)).not.toBeInTheDocument();
  });

  it("rings the face green while it's mine and my voice is sent", () => {
    const { container, rerender } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={{ ...bruno(false), isMe: true }}
        talking
      />,
    );
    expect(container.querySelector("[data-talking]")).not.toBeNull();
    rerender(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={{ ...bruno(false), isMe: true }}
      />,
    );
    expect(container.querySelector("[data-talking]")).toBeNull();
  });

  it("says You when I'm on the stage", () => {
    render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={{ ...bruno(false), isMe: true }}
      />,
    );
    expect(screen.getByRole("heading", { name: "You" })).toBeInTheDocument();
  });
});

const friend = (id: string, name: string): Friend => ({ id, name, hue: 100, online: true });
const people = (...names: string[]) => names.map((n, i) => friend(`user-${i + 1}`, n));

describe("now watching: who's watching", () => {
  it("shows who's watching: their avatars side by side and how many", () => {
    const { container } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={bruno(false)}
        watchers={people("Henrique", "Diego")}
      />,
    );

    expect(
      screen.getByText((_, el) => el?.textContent?.endsWith("2 watching") === true && el.children.length === 3),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("[data-watcher]")).toHaveLength(2);
  });

  it("shows up to 4 avatars, and the count covers the rest", () => {
    const { container } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={bruno(false)}
        watchers={people("Ana", "Diego", "Carla", "Leo", "Rui", "Bia")}
      />,
    );

    expect(
      screen.getByText((_, el) => el?.textContent?.endsWith("6 watching") === true && el.children.length === 3),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("[data-watcher]")).toHaveLength(4);
  });

  it("shows nothing about watching while nobody watches", () => {
    render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={bruno(false)}
        watchers={[]}
      />,
    );
    expect(screen.queryByText(/watching/)).not.toBeInTheDocument();
  });
});

describe("now watching: an empty stage", () => {
  it("says nobody's sharing, with who's here", () => {
    const { container } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={null}
        others={people("Bruno", "Ana", "Diego")}
      />,
    );

    expect(screen.getByRole("heading", { name: "Nobody is sharing yet" })).toBeInTheDocument();
    expect(screen.getByText("Bruno, Ana and Diego are here.")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-here]")).toHaveLength(3);
    expect(screen.queryByText("LIVE")).not.toBeInTheDocument();
  });

  it("says nobody else is here when I'm alone, with no avatars", () => {
    const { container } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={null}
        others={[]}
      />,
    );

    expect(screen.getByText("Nobody else is here yet.")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-here]")).toHaveLength(0);
  });

  it("shows the avatars of the first four at most", () => {
    const { container } = render(
      <StageNowWatching
        meId="P0000999"
        onProfile={() => undefined}
        onWatcherProfile={() => undefined}
        sharer={null}
        others={people("A", "B", "C", "D", "E", "F")}
      />,
    );
    expect(container.querySelectorAll("[data-here]")).toHaveLength(4);
  });

  it("opens the person's profile from their name, under it", async () => {
    const onProfile = vi.fn();
    render(
      <StageNowWatching
        meId="P0000999"
        onProfile={onProfile}
        onWatcherProfile={() => undefined}
        sharer={bruno(false)}
      />,
    );

    const name = screen.getByRole("button", { name: "Bruno" });
    await userEvent.click(name);

    expect(onProfile).toHaveBeenCalledWith("P0000007", name);
  });
});

it("says the stage's cut name whole in its tooltip, as the keyboard reaches it too", () => {
  vi.useFakeTimers();
  const long = { ...bruno(false), person: { ...bruno(false).person, name: LONG_NAME } };
  render(<StageNowWatching meId="P0000999" onProfile={vi.fn()} onWatcherProfile={vi.fn()} sharer={long} />);
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  restOn(screen.getByRole("button", { name: LONG_NAME }));
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
