import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { aUser, installFakeApi, MY_CODE, someoneSharing } from "@testing/fakes/api.fake";
import { HeaderAlone } from "./header-alone.component";

const me = () => aUser({ status: "MEMBER", name: "Henrique Brauveres", code: MY_CODE });

const header = () =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <HeaderAlone me={me()} onSignOut={vi.fn()} />
    </MemoryRouter>,
  );

it("is the room's header without the room: search, Enter room, the bell, my account; no people", () => {
  installFakeApi({ me: me() });
  header();
  const bar = screen.getByRole("banner");

  expect(within(bar).getByLabelText("Xovê")).toBeInTheDocument();
  expect(within(bar).getByRole("searchbox", { name: "Find someone by name or code" })).toBeInTheDocument();
  expect(within(bar).getByRole("link", { name: "Enter room" })).toHaveAttribute("href", "/room");
  expect(within(bar).getByRole("button", { name: /^Activity/ })).toBeInTheDocument();
  expect(within(bar).getByRole("button", { name: "Henrique Brauveres: account" })).toBeInTheDocument();
  expect(within(bar).queryByRole("button", { name: /here$/ })).not.toBeInTheDocument();
  expect(within(bar).queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
});

it("rings the bell for what happens in the room while I'm away from it", async () => {
  const server = installFakeApi({ me: me() });
  eventStream.connect();
  header();
  await act(async () => {});

  act(() => server.send("stream.updated", someoneSharing("Ana", 3)));

  expect(await screen.findByRole("button", { name: /Ana started sharing/ })).toBeInTheDocument();
});
