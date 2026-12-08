import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { expect, it } from "vitest";
import { loadInviteAnswered } from "@services/preferences-service";
import { aProfile } from "@testing/factories/profile.factory";
import { installFakeApi } from "@testing/fakes/api.fake";
import { INVITE_COPY } from "./constants/room-profile-invite.constants";
import { RoomProfileInvite } from "./room-profile-invite.component";

function Address() {
  return <output aria-label="address">{useLocation().pathname}</output>;
}

/** Me, a member from before profiles with nothing of my own, in the room. */
async function invited() {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: "K7Q4M2XP", name: "Henrique", joined: "2024-01-15" })];
  render(
    <MemoryRouter initialEntries={["/room"]}>
      <Address />
      <RoomProfileInvite code="K7Q4M2XP" />
    </MemoryRouter>,
  );
  return screen.findByRole("dialog", { name: INVITE_COPY.title });
}

const address = () => screen.getByRole("status", { name: "address" });

it("invites me by name and code, with what a profile holds and how it is now", async () => {
  const card = await invited();

  expect(card).toHaveAccessibleDescription(INVITE_COPY.line);
  expect(card).toHaveTextContent("HenriqueK7Q4-M2XP");
  const tiles = within(screen.getByRole("list", { name: "What a profile holds" })).getAllByRole("listitem");
  expect(tiles.map((t) => t.textContent)).toEqual(INVITE_COPY.tiles.map((t) => `${t.name}${t.now}`));
});

it("Set up my profile opens it over the room, and the invite is answered", async () => {
  await invited();

  await userEvent.click(screen.getByRole("button", { name: INVITE_COPY.setUp }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(address()).toHaveTextContent("/u/K7Q4M2XP");
  expect(loadInviteAnswered()).toBe(true);
});

it("Not now closes it in the room, and the invite is answered", async () => {
  await invited();

  await userEvent.click(screen.getByRole("button", { name: INVITE_COPY.notNow }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(address()).toHaveTextContent("/room");
  expect(loadInviteAnswered()).toBe(true);
});

it("takes Escape (the browser's cancel) as Not now", async () => {
  const card = await invited();

  fireEvent(card, new Event("cancel", { cancelable: true }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(loadInviteAnswered()).toBe(true);
});
