import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { adminViewStore } from "@shared/stores/admin-view-store";
import { AuthProvider } from "@shared/stores/auth-store";
import { ProfileView } from "./profile-view.component";

const marina = () =>
  aProfile({
    name: "Marina",
    about: "Friday games.",
    previousNames: ["Mari"],
    accounts: [{ network: "STEAM", handle: "marina", url: null }],
    joined: "2024-01-15",
  });

it("shows someone's profile with no way to change it", () => {
  render(<ProfileView profile={marina()} mine={false} place="layer" />);

  expect(screen.getByRole("article", { name: "Marina's profile" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(screen.getByText("Friday games.")).toBeInTheDocument();
  expect(screen.getByText("Joined Jan 2024")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Find me on" })).toHaveTextContent("marina Steam");
  expect(screen.getByRole("region", { name: "Profile code" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Edit|^Change your/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
});

it("leaves out About, Joined and Find me on when there's nothing", () => {
  render(<ProfileView profile={aProfile({ name: "Rafa" })} mine={false} place="alone" />);

  expect(screen.queryByText("Find me on")).not.toBeInTheDocument();
  expect(screen.queryByText(/^Joined/)).not.toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Profile code" })).toBeInTheDocument();
});

it("puts the comments in their column", () => {
  render(<ProfileView profile={marina()} mine={false} place="layer" comments={<p>the comments</p>} />);

  expect(screen.getByText("the comments")).toBeInTheDocument();
});

it("on my own, puts my pieces in their places, each given what everyone sees there", () => {
  render(
    <ProfileView
      profile={aProfile({ name: "Marina", about: null })}
      mine
      place="layer"
      pieces={{
        name: (shown) => <div data-testid="name">{shown}</div>,
        about: (shown) => <p>{shown ? "has About" : "About's box"}</p>,
        accounts: <p>my accounts</p>,
        picture: <button type="button">picture's button</button>,
        banner: <button type="button">banner's button</button>,
      }}
    />,
  );

  expect(screen.getByTestId("name")).toHaveTextContent("Marina");
  expect(screen.getByText("About's box")).toBeInTheDocument();
  expect(screen.getByText("my accounts")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "picture's button" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "banner's button" })).toBeInTheDocument();
});

it("shows an admin the names Marina hid only with the admin view on", async () => {
  installFakeApi({ me: aUser({ admin: true }) });
  render(
    <AuthProvider>
      <ProfileView profile={{ ...marina(), hiddenNames: ["Nina"] }} mine={false} place="layer" />
    </AuthProvider>,
  );

  await userEvent.click(await screen.findByRole("button", { name: "Previous names" }));
  expect(screen.getByText("Mari")).toBeInTheDocument();
  expect(screen.queryByText("Nina")).not.toBeInTheDocument();
  act(() => adminViewStore.set(true));
  expect(screen.getByText("Nina")).toBeInTheDocument();
});
