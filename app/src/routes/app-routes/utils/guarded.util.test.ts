import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { AuthProvider } from "@shared/stores/auth-store";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { guarded } from "./guarded.util";

it("shows its page to the people its rule allows", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER" }) });
  render(createElement(MemoryRouter, null, createElement(AuthProvider, null, guarded("member", "the room"))));
  expect(await screen.findByText("the room")).toBeInTheDocument();
});
