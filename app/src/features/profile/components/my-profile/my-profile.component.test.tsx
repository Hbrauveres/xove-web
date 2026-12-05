import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { MyProfile } from "./my-profile.component";

/** My profile, as the screen draws it alone. */
const renderMine = () =>
  render(
    <MemoryRouter>
      <MyProfile place="alone" />
    </MemoryRouter>,
  );

const veres = () =>
  aProfile({
    code: MY_CODE,
    name: "Veres",
    about: "Building Xovê.",
    previousNames: ["Henrique", "hbrauveres"],
    accounts: [{ network: "STEAM", handle: "veres", url: null }],
  });

const open = async (left = 3) => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [veres()];
  server.nameChangesLeft = left;
  server.nextNameChangeAt = left ? null : new Date(2026, 11, 3, 14, 52).toISOString();
  renderMine();
  await screen.findByRole("article", { name: /Your profile/ });
  return server;
};

it("shows my page as others see it, with nothing open and no Edit profile", async () => {
  await open();

  expect(screen.getByRole("heading", { level: 1, name: "Veres" })).toBeInTheDocument();
  expect(screen.getByText("Building Xovê.")).toBeInTheDocument();
  expect(screen.getByText("veres")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Comments" })).toBeInTheDocument();
});

it("saves About alone, in place, leaving the name and accounts as they were", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit About" }));
  const about = screen.getByRole("textbox", { name: "About you" });
  await user.clear(about);
  await user.type(about, "Still building.");
  await user.click(screen.getByRole("button", { name: "Save About" }));

  expect(await screen.findByText("Still building.")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(server.profiles[0]).toMatchObject({
    name: "Veres",
    about: "Still building.",
    accounts: [{ network: "STEAM", handle: "veres", url: null }],
  });
});

it("keeps a name being typed through a click elsewhere, and drops it on Esc", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit your name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), " the 2nd");
  await user.click(screen.getByText("Building Xovê."));
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Veres the 2nd");
  await user.click(screen.getByRole("textbox", { name: "Name" }));
  await user.keyboard("{Escape}");

  expect(screen.getByRole("heading", { level: 1, name: "Veres" })).toBeInTheDocument();
  expect(server.profiles[0]?.name).toBe("Veres");
});

it("says what's wrong with a name where it's typed, and won't save it", async () => {
  await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Edit your name" }));
  await user.clear(screen.getByRole("textbox", { name: "Name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "V");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("A name needs 2 to 32 characters.");
  expect(screen.getByRole("button", { name: "Save your name" })).toBeDisabled();
});

it("says when the next rename is allowed after the third", async () => {
  await open(0);
  const user = userEvent.setup();
  const at = new Date(2026, 11, 3, 14, 52).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  await user.click(screen.getByRole("button", { name: "Edit your name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), " the 4th");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(
    `You've changed your name 3 times in 30 minutes. Next change at ${at}.`,
  );
  expect(screen.getByRole("button", { name: "Save your name" })).toBeDisabled();
});

it("shows my empty sections as boxes to fill", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: MY_CODE, name: "Veres", about: null })];
  renderMine();
  const user = userEvent.setup();

  await user.click(await screen.findByRole("button", { name: "Add a line" }));
  expect(screen.getByRole("textbox", { name: "About you" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Find me on" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add an account" })).toBeInTheDocument();
});

it("removes an account only once confirmed, saved at once", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Remove Steam" }));
  await user.click(screen.getByRole("button", { name: "Remove" }));

  expect(await screen.findByRole("button", { name: "Add an account" })).toBeInTheDocument();
  expect(server.profiles[0]?.accounts).toEqual([]);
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

it("opens the banner editor from the banner's button, and keeps the colours saved there", async () => {
  const server = await open();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: "Change your banner" }));
  const editor = screen.getByRole("dialog", { name: "Your banner" });
  expect(within(editor).getByRole("tab", { name: "Colours" })).toHaveAttribute("aria-selected", "true");
  fireEvent.change(within(editor).getByRole("slider", { name: "Colour 1's strength" }), { target: { value: "35" } });
  await user.click(within(editor).getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("button", { name: "Change your banner" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  const mine = server.profiles.find((p) => p.code === MY_CODE);
  expect(mine?.bannerShows).toBe("colours");
  expect(mine?.bannerColours?.colours[0]?.strength).toBe(35);
});
