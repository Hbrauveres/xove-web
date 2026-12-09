import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { aRoomSession } from "../../../../../testing/factories/room-session.factory";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { aSharer } from "../../../../../testing/factories/sharer.factory";
import { hearsEveryone } from "@testing/factories/room-hearing.factory";
import { codeOf, installFakeApi } from "../../../../../testing/fakes/api.fake";
import type { PeopleSession } from "../../../stores/room-session";
import { PeopleList } from "./people-list.component";

afterEach(() => vi.useRealTimers());

/** Twelve people, Marina and Rafa live, Marina on my stage; 20 seats, `waiting` in the queue. */
function twelve(waiting = 0): PeopleSession {
  const names = ["Henrique", "Marina", "Rafa", "Veres", "Lu", "Ana", "Bia", "João", "Caio", "Duda", "Tati", "Gabi"];
  const people = names.map((name, i) => ({ id: codeOf(i + 1), name, hue: 10 * i, online: true }));
  return aRoomSession({
    people: {
      people,
      meId: codeOf(1),
      sharers: [
        aSharer({ id: codeOf(3), name: "Rafa", since: 100 }),
        aSharer({ id: codeOf(2), name: "Marina", since: 200 }),
      ],
      stageId: codeOf(2),
      watchingOf: { [codeOf(4)]: { sharerId: codeOf(2), kind: "screen" } },
      arrivedAt: Object.fromEntries(people.map((p, i) => [p.id, i])),
      seats: { total: 20, taken: 12, waiting },
    },
  }).people;
}

function setup(facts = twelve(), hang: string[] = []) {
  const server = installFakeApi();
  for (const name of hang) server.hanging.add(`GET /api/people/${facts.people.find((p) => p.name === name)?.id}`);
  server.profiles = facts.people.map((p) => aProfile({ code: p.id, name: p.name }));
  const user = onFakeClock();
  const onCardShown = vi.fn();
  const list = (folding: boolean) => (
    <MemoryRouter>
      <PeopleList facts={facts} folding={folding} onCardShown={onCardShown} />
    </MemoryRouter>
  );
  const { unmount, rerender } = render(list(false));
  const fold = () => rerender(list(true));
  const settle = async () => {
    for (let i = 0; i < 12; i++) await act(async () => vi.runOnlyPendingTimers());
  };
  return { user, settle, unmount, onCardShown, fold };
}

const names = (heading: string) => {
  const list = screen.getByRole("list", { name: heading });
  return within(list)
    .getAllByRole("button")
    .map((b) => b.textContent);
};

describe("the people in the drawer", () => {
  it("rings the live red, and green whoever I hear talking; a voice I muted lights nothing", () => {
    const talking = aSharer({ id: codeOf(3), name: "Rafa", since: 100, hasVoice: true, speaking: true });
    const facts = { ...twelve(), sharers: [talking, aSharer({ id: codeOf(2), name: "Marina", since: 200 })] };
    const faceOf = (name: string) =>
      screen
        .getByRole("button", { name: (said) => said.startsWith(`${name}'s profile`) })
        .querySelector("[data-ring], [data-initial]");
    const first = setup(facts);
    expect(faceOf("Rafa")).toHaveAttribute("data-talking");
    expect(faceOf("Marina")).toHaveAttribute("data-ring");
    expect(faceOf("Marina")).not.toHaveAttribute("data-talking");
    first.unmount();
    const muted = () => ({ ...hearsEveryone(), voice: { volume: 1, muted: true } });
    setup({ ...facts, hearOf: muted });
    expect(faceOf("Rafa")).toHaveAttribute("data-ring");
    expect(faceOf("Rafa")).not.toHaveAttribute("data-talking");
  });

  it("rings my watching row green while my voice is sent", () => {
    setup({ ...twelve(), meTalking: true });
    const mine = screen.getByRole("button", { name: /^Your profile/ }).querySelector("[data-initial]");
    expect(mine).toHaveAttribute("data-talking");
  });

  it("shows the seats, the live first (the stage's), then everyone else, me first, each with their line", () => {
    setup();
    expect(screen.getByRole("meter", { name: "Seats taken" })).toHaveAttribute(
      "aria-valuetext",
      "12 of 20 seats taken",
    );
    expect(names("On screen")[0]).toContain("Marina");
    expect(names("On screen")[1]).toContain("Rafa");
    expect(names("Watching")[0]).toContain("Henrique (you)");
    expect(names("Watching")[1]).toContain("Veres");
    expect(names("Watching")[1]).toContain("Watching Marina");
    expect(names("Watching")[2]).toContain("Hanging around");
  });

  it("finds a name past 8 people: typing ca leaves Caio and hides On screen", async () => {
    const { user } = setup();
    await user.type(screen.getByRole("searchbox", { name: "Find a name" }), "ca");
    expect(names("Watching")).toHaveLength(1);
    expect(names("Watching")[0]).toContain("Caio");
    expect(screen.queryByRole("heading", { name: /On screen/ })).toBeNull();
  });

  it("keeps the waiting line out of what scrolls", () => {
    setup(twelve(2));
    const scroll = screen.getByRole("region", { name: "People here" });
    expect(within(scroll).queryByText(/waiting/)).toBeNull();
    expect(screen.getByText("2 people are waiting for a seat.")).toBeInTheDocument();
  });

  it("opens one card at a time: a press on another row folds the first, then unfolds it", async () => {
    const { user, settle } = setup();
    await user.click(screen.getByRole("button", { name: /Ana's profile/ }));
    await settle();
    expect(screen.getByRole("article", { name: "Ana's profile" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Bia's profile:/ }));
    await settle();
    expect(screen.queryByRole("article", { name: "Ana's profile" })).toBeNull();
    expect(screen.getByRole("article", { name: "Bia's profile" })).toBeInTheDocument();
  });

  it("folds its open card when the drawer folds, and says it's gone only once it has", async () => {
    const { user, settle, onCardShown, fold } = setup();
    await user.click(screen.getByRole("button", { name: /Ana's profile/ }));
    await settle();
    expect(onCardShown).toHaveBeenLastCalledWith(true);
    fold();
    expect(onCardShown).toHaveBeenLastCalledWith(true);
    await settle();
    expect(screen.queryByRole("article", { name: "Ana's profile" })).toBeNull();
    expect(onCardShown).toHaveBeenLastCalledWith(false);
  });

  it("says no card is left when the drawer folds while a card still waits for its profile", async () => {
    const { user, settle, onCardShown, fold } = setup(twelve(), ["Ana"]);
    await user.click(screen.getByRole("button", { name: /Ana's profile/ }));
    await settle();
    expect(onCardShown).toHaveBeenLastCalledWith(true);
    fold();
    await settle();
    expect(onCardShown).toHaveBeenLastCalledWith(false);
  });
});
