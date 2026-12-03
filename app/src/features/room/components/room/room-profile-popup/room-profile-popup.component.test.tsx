import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi, MY_CODE } from "../../../../../testing/fakes/api.fake";
import { RoomProfilePopup } from "./room-profile-popup.component";

function opener() {
  const button = document.createElement("button");
  document.body.append(button);
  return button;
}

it("shows the profile of the person whose row was pressed", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina", about: "Hi" })];

  render(
    <RoomProfilePopup
      opened={{ code: codeOf(7), anchor: opener(), side: "beside" }}
      meId={MY_CODE}
      onClose={vi.fn()}
    />,
  );

  expect(await screen.findByRole("dialog", { name: "Marina's profile" })).toHaveTextContent("Hi");
  expect(screen.getByRole("link", { name: "Open Marina's profile" })).toBeInTheDocument();
});

it("on my own, offers to edit", async () => {
  installFakeApi();

  render(
    <RoomProfilePopup opened={{ code: MY_CODE, anchor: opener(), side: "below" }} meId={MY_CODE} onClose={vi.fn()} />,
  );

  expect(await screen.findByRole("link", { name: "Edit your profile" })).toBeInTheDocument();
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
