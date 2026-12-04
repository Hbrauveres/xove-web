import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { codeOf } from "@testing/factories/person-code.factory";
import { SomeonesProfile } from "./someones-profile.component";

const renderTheirs = (code: string) =>
  render(
    <MemoryRouter>
      <SomeonesProfile code={code} place="alone" />
    </MemoryRouter>,
  );

it("shows someone's profile read-only: no edit control anywhere", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina", about: "Friday games.", previousNames: ["Mari"] })];
  renderTheirs(codeOf(7));

  expect(await screen.findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(screen.getByText("Friday games.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Copy profile code" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Edit|^Change your/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Remove/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("says no one has a code that finds nobody", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER" }) });
  renderTheirs("ZZZZZZZZ");

  expect(await screen.findByRole("heading", { name: "No one has this code" })).toBeInTheDocument();
});
