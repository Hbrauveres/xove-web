import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { aRoomSession } from "../../../../../testing/factories/room-session.factory";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { RoomSessionContext } from "../../../stores/room-session";
import { RoomPeople } from "./room-people.component";

it("draws the drawer from the room's people", () => {
  installFakeApi();
  const me = { id: "P0000001", name: "Henrique", hue: 210, online: true };
  const ana = { id: "P0000002", name: "Ana", hue: 30, online: true };
  render(
    <MemoryRouter>
      <RoomSessionContext.Provider value={aRoomSession({ people: { people: [me, ana], meId: me.id } })}>
        <RoomPeople open step="open" onFold={() => {}} onCardShown={() => {}} />
      </RoomSessionContext.Provider>
    </MemoryRouter>,
  );
  expect(screen.getByRole("tab", { name: "People 2" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Ana's profile/ })).toBeInTheDocument();
});

it("leaves nothing in the page while folded, not even hidden", () => {
  installFakeApi();
  render(
    <MemoryRouter>
      <RoomSessionContext.Provider value={aRoomSession()}>
        <RoomPeople open={false} step="folded" onFold={() => {}} onCardShown={() => {}} />
      </RoomSessionContext.Provider>
    </MemoryRouter>,
  );
  expect(document.querySelector('[role="tab"]')).toBeNull();
});
