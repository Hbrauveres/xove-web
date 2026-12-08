import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, it } from "vitest";
import { AuthProvider } from "../../shared/stores/auth-store";
import { aProfile } from "../../testing/factories/profile.factory";
import { aUser, codeOf, installFakeApi } from "../../testing/fakes/api.fake";
import { ProfileLayer } from "./profile-layer.component";

it("is named by whose profile it is; its bar says User profile", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  render(
    <MemoryRouter initialEntries={[`/u/${codeOf(7)}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/u/:code" element={<ProfileLayer />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  const layer = await screen.findByRole("dialog", { name: "Marina" });
  expect(await within(layer).findByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(within(layer).getByRole("heading", { level: 2, name: "Marina" })).toHaveTextContent("User profile");
});
