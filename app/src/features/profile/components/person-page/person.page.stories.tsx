import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { aProfile } from "@testing/factories/profile.factory";
import { PersonPage } from "./person.page";

const me = { code: "P0000999", name: "Veres", email: "", picture: null, status: "MEMBER", admin: false };
const marina = aProfile({
  code: "K7Q4M2XP",
  name: "Marina",
  about: "Plays too much Valorant.",
  previousNames: ["Mari"],
  accounts: [{ network: "STEAM", handle: "Mari", url: null }],
});

/** The API: me, and Marina's profile; any other code finds no one. */
function answer() {
  profileCacheStore.reset();
  const real = window.fetch;
  window.fetch = async (input) => {
    const path = new URL(String(input), location.origin).pathname;
    if (path === "/api/me") return Response.json(me);
    if (path === `/api/people/${marina.code}`) return Response.json(marina);
    return Response.json({ detail: "No one has this code" }, { status: 404 });
  };
  return () => {
    window.fetch = real;
  };
}

const meta: Meta<typeof PersonPage> = {
  title: "Profile/Someone's page",
  component: PersonPage,
  parameters: { layout: "fullscreen" },
  beforeEach: answer,
  decorators: [
    (Story, { parameters }) => (
      <AuthProvider>
        <MemoryRouter initialEntries={[parameters.path ?? "/u/K7Q4-M2XP"]}>
          <Routes>
            <Route path="/u/:code" element={<Story />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PersonPage>;

/** Marina's page. */
export const Someone: Story = {};
/** A code that finds no one. */
export const NoOne: Story = { parameters: { path: "/u/ZZZZZZZZ" } };
