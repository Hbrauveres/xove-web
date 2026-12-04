import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { expect, it } from "vitest";
import { AuthProvider } from "../../shared/stores/auth-store";
import { aUser, installFakeApi, MY_CODE } from "../../testing/fakes/api.fake";
import { MyProfileAddress } from "./my-profile-address.component";

function Where() {
  const location = useLocation();
  return <p>{`at ${location.pathname} ${JSON.stringify(location.state)}`}</p>;
}

it("sends an old link to /profile on to mine, keeping what lies underneath", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE }) });
  render(
    <MemoryRouter initialEntries={[{ pathname: "/profile", state: { underneath: { pathname: "/room" } } }]}>
      <AuthProvider>
        <Routes>
          <Route path="/profile" element={<MyProfileAddress />} />
          <Route path="/u/:code" element={<Where />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  expect(await screen.findByText(`at /u/${MY_CODE} {"underneath":{"pathname":"/room"}}`)).toBeInTheDocument();
});
