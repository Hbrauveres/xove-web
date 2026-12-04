import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { AuthProvider } from "../../shared/stores/auth-store";
import { aUser, installFakeApi } from "../../testing/fakes/api.fake";
import { LayerRoutes } from "./layer-routes.component";

const over = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <LayerRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );

it("opens Admin in a layer for an admin", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER", admin: true }), requests: [], members: [] });
  over("/admin");

  expect(await screen.findByRole("dialog", { name: "Admin" })).toBeInTheDocument();
});

it("draws nothing over the room for any other address", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER" }) });
  over("/room");

  await act(async () => {});
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
