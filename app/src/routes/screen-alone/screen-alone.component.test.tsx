import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, it } from "vitest";
import { AuthProvider } from "../../shared/stores/auth-store";
import { aUser, installFakeApi } from "../../testing/fakes/api.fake";
import { ScreenAlone } from "./screen-alone.component";

it("puts the room's header over the screen and Xovê's scrollbar over the page; signing out goes home", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER", name: "Henrique" }) });
  const { container } = render(
    <MemoryRouter initialEntries={["/admin"]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<p>home</p>} />
          <Route
            path="/admin"
            element={
              <ScreenAlone rule="member">
                <p>the screen</p>
              </ScreenAlone>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
  const user = userEvent.setup();

  expect(await screen.findByRole("link", { name: "Enter room" })).toBeInTheDocument();
  expect(screen.getByText("the screen")).toBeInTheDocument();
  expect(container.querySelector('[data-scroll-thumb="page"]')).not.toBeNull();
  await user.click(screen.getByRole("button", { name: "Henrique: account" }));
  await user.click(screen.getByRole("button", { name: "Sign out" }));

  expect(await screen.findByText("home")).toBeInTheDocument();
});
