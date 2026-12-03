import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { codeOf, MY_CODE } from "@testing/factories/person-code.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { renderApp } from "@testing/factories/app-render.factory";

const marina = () => aProfile({ code: codeOf(7), name: "Marina", about: "Friday games.", previousNames: ["Mari"] });

const member = () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [marina()];
  return server;
};

it("shows someone's page, read-only, from their code as typed", async () => {
  member();
  renderApp("/u/p000-0007");

  expect(await screen.findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(screen.getByText("Friday games.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Copy profile code" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("says no one has a code that finds nobody", async () => {
  member();
  renderApp("/u/ZZZZZZZZ");

  expect(await screen.findByRole("heading", { name: "No one has this code" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to the room" })).toHaveAttribute("href", "/room");
});

it("opens my own code's page as my profile", async () => {
  member();
  renderApp(`/u/${MY_CODE}`);

  expect(await screen.findByRole("button", { name: "Edit profile" })).toBeInTheDocument();
});

it("keeps non-members out", async () => {
  installFakeApi({ me: aUser({ status: "NONE" }) });
  renderApp(`/u/${codeOf(7)}`);

  expect(await screen.findByRole("heading", { name: /you need access/i })).toBeInTheDocument();
});
