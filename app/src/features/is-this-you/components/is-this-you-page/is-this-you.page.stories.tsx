import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { IsThisYouPage } from "./is-this-you.page";

/** The API, as far as the page asks it: me, asked "Is this you?". */
function answerAsMe() {
  const me = {
    id: 7,
    code: "P0000999",
    name: "Henrique Brauveres",
    email: "henrique@example.com",
    picture: null,
    status: "MEMBER",
    admin: false,
    confirm: true,
  };
  const real = window.fetch;
  window.fetch = async (input) => {
    const path = new URL(String(input), location.origin).pathname;
    return path === "/api/me" ? Response.json(me) : new Response(null, { status: 204 });
  };
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta: Meta<typeof IsThisYouPage> = {
  title: "Is this you?/Page",
  component: IsThisYouPage,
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
  beforeEach: answerAsMe,
};

export default meta;

/** Back after days away: my profile and my Google email, before going in. */
export const Asked: StoryObj<typeof meta> = {};
