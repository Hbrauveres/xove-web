import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { SetUpPage } from "./profile-set-up.page";

const code = "P0000999";
const name = "Henrique Brauveres";

/** The API, as far as the page asks it: me, a new member still to set up, and my profile as Google left it. */
function answerAsNewcomer() {
  const me = { id: 7, code, name, email: "henrique@example.com", picture: null, status: "MEMBER", admin: false };
  const profile = { code, name, previousNames: [], about: null, accounts: [], picture: null, banner: null };
  const real = window.fetch;
  window.fetch = async (input) => {
    const path = new URL(String(input), location.origin).pathname;
    if (path === "/api/me") return Response.json({ ...me, setUp: true });
    if (path === "/api/me/profile") return Response.json({ profile, nameChangesLeft: 3, nextNameChangeAt: null });
    return new Response(null, { status: 204 });
  };
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta: Meta<typeof SetUpPage> = {
  title: "Profile/Set up your profile",
  component: SetUpPage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <AuthProvider>
          <Story />
        </AuthProvider>
      </MemoryRouter>
    ),
  ],
  beforeEach: answerAsNewcomer,
};

export default meta;

/** A new member, once, before the room: Google's name, the initial, the banner drawn from the code. */
export const New: StoryObj<typeof meta> = {};
