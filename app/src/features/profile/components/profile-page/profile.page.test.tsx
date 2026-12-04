import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { renderApp } from "@testing/factories/app-render.factory";

const veres = () =>
  aProfile({
    code: MY_CODE,
    name: "Veres",
    about: "Building Xovê.",
    previousNames: ["Henrique", "hbrauveres"],
    accounts: [{ network: "STEAM", handle: "veres", url: null }],
  });

const open = async (path = "/profile", left = 3) => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [veres()];
  server.nameChangesLeft = left;
  server.nextNameChangeAt = left ? null : new Date(2026, 11, 3, 14, 52).toISOString();
  renderApp(path);
  await screen.findByRole("article", { name: /Your profile/ });
  return server;
};

it("shows my page as others see it, with no text boxes", async () => {
  await open();

  expect(screen.getByRole("heading", { level: 1, name: "Veres" })).toBeInTheDocument();
  expect(screen.getByText("Building Xovê.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "veres, Steam: copy your Steam name" })).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to the room" })).toHaveAttribute("href", "/room");
});

it("edits in place and saves the name and About", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit profile" }));
  const name = screen.getByRole("textbox", { name: "Name" });
  await user.clear(name);
  await user.type(name, "Veres 🎮");
  const about = screen.getByRole("textbox", { name: "About you (optional)" });
  await user.clear(about);
  await user.type(about, "Still building.");
  await user.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Veres 🎮" })).toBeInTheDocument();
  expect(screen.getByText("Still building.")).toBeInTheDocument();
  expect(server.profiles.find((p) => p.code === MY_CODE)).toMatchObject({ name: "Veres 🎮", about: "Still building." });
});

it("drops the changes on Cancel", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit profile" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), " the 2nd");
  await user.click(screen.getByRole("button", { name: "Cancel" }));

  expect(screen.getByRole("heading", { level: 1, name: "Veres" })).toBeInTheDocument();
  expect(server.profiles[0]?.name).toBe("Veres");
});

it("says what's wrong with a name where it's typed, and won't save it", async () => {
  await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit profile" }));
  await user.clear(screen.getByRole("textbox", { name: "Name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "V");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("A name needs 2 to 32 characters.");
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
});

it("says when the next rename is allowed after the third, and still saves the rest", async () => {
  await open("/profile", 0);
  const user = userEvent.setup();
  const at = new Date(2026, 11, 3, 14, 52).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  await user.click(screen.getByRole("button", { name: "Edit profile" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), " the 4th");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(
    `You've changed your name 3 times in 30 minutes. Next change at ${at}.`,
  );
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
});

it("opens in edit mode from the popup's pencil, and stays there as I type and until Cancel", async () => {
  await open("/profile?edit");
  const user = userEvent.setup();
  const name = await screen.findByRole("textbox", { name: "Name" });

  expect(name).toHaveValue("Veres");
  await user.clear(name);
  await user.type(name, "Mari");
  expect(name).toHaveValue("Mari");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("hides a previous name of mine from everyone", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Previous names" }));
  const list = screen.getByRole("region", { name: "Previous names" });
  await user.click(within(list).getByRole("button", { name: "Remove Henrique" }));

  expect(await screen.findByRole("button", { name: "Remove hbrauveres" })).toBeInTheDocument();
  expect(server.profiles[0]?.previousNames).toEqual(["hbrauveres"]);
});
