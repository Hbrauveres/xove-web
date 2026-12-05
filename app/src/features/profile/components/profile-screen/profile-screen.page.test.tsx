import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { codeOf, MY_CODE } from "@testing/factories/person-code.factory";
import { ProfileScreen } from "./profile-screen.page";

/** The screen at an address, as the routes draw it alone. */
const renderScreen = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/u/:code" element={<ProfileScreen place="alone" />} />
        </Routes>
      </AuthProvider>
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

it("opens mine, editable, at my own code", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [veres()];
  renderScreen(`/u/${MY_CODE}`);

  expect(await screen.findByRole("article", { name: /Your profile/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Edit your name" })).toBeInTheDocument();
});

it("opens someone's, read-only, from their code as typed", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  renderScreen("/u/p000-0007");

  expect(await screen.findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Edit|^Change your/ })).not.toBeInTheDocument();
});
