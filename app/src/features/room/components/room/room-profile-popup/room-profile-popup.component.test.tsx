import { render as renderAlone, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useLocation } from "react-router";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi, MY_CODE } from "../../../../../testing/fakes/api.fake";
import { RoomProfilePopup } from "./room-profile-popup.component";

/** Where the app is, and what lies underneath. */
function Address() {
  const location = useLocation();
  return <output aria-label="address">{`${location.pathname} ${JSON.stringify(location.state)}`}</output>;
}

/** The popup in the room, as it opens there. */
const render = (popup: ReactElement) =>
  renderAlone(
    <MemoryRouter initialEntries={["/room"]}>
      <Address />
      {popup}
    </MemoryRouter>,
  );

function opener() {
  const button = document.createElement("button");
  document.body.append(button);
  return button;
}

it("shows the profile of the person whose row was pressed; its name opens the full one over the room", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina", about: "Hi" })];
  const onClose = vi.fn();
  render(
    <RoomProfilePopup opened={{ code: codeOf(7), anchor: opener(), side: "below" }} meId={MY_CODE} onClose={onClose} />,
  );

  expect(await screen.findByRole("dialog", { name: "Marina's profile" })).toHaveTextContent("Hi");
  await userEvent.click(screen.getByRole("button", { name: "Open Marina's profile" }));

  const address = screen.getByRole("status", { name: "address" });
  expect(address).toHaveTextContent(`/u/${codeOf(7)} {"underneath":{"pathname":"/room"`);
  // It grows from the popup's box.
  expect(address).toHaveTextContent('"from":{"left":0,"top":0,"width":0,"height":0}');
  expect(onClose).toHaveBeenCalled();
});

it("on my own, the name opens mine", async () => {
  installFakeApi();

  render(
    <RoomProfilePopup opened={{ code: MY_CODE, anchor: opener(), side: "below" }} meId={MY_CODE} onClose={vi.fn()} />,
  );

  expect(await screen.findByRole("button", { name: /^Open your profile, / })).toBeInTheDocument();
});

it("says no one has a code that's no member's", async () => {
  installFakeApi();

  render(
    <RoomProfilePopup opened={{ code: codeOf(8), anchor: opener(), side: "below" }} meId={MY_CODE} onClose={vi.fn()} />,
  );

  expect(await screen.findByText("No one has this code")).toBeInTheDocument();
});

it("closes with Escape, giving the keyboard back to what opened it", async () => {
  installFakeApi();
  const button = opener();
  const onClose = vi.fn();
  render(
    <RoomProfilePopup opened={{ code: MY_CODE, anchor: button, side: "below" }} meId={MY_CODE} onClose={onClose} />,
  );

  await userEvent.keyboard("{Escape}");

  expect(onClose).toHaveBeenCalled();
  expect(button).toHaveFocus();
});

it("rings a live person's face red, never green: talking shows in the drawer and on the stage", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  render(
    <RoomProfilePopup
      opened={{ code: codeOf(7), anchor: opener(), side: "below" }}
      meId={MY_CODE}
      live
      onClose={vi.fn()}
    />,
  );

  const popup = await screen.findByRole("dialog", { name: "Marina's profile" });
  expect(popup.querySelector("[data-ring]")).not.toBeNull();
  expect(popup.querySelector("[data-talking]")).toBeNull();
});
