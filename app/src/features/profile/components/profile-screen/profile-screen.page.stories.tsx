import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileScreen } from "./profile-screen.page";

/** The API, as far as the screen asks it: who I am, someone's profile, and its comments. */
function answerWith() {
  const me = {
    email: "me@example.com",
    name: "Veres",
    code: "K7Q4M2XP",
    picture: null,
    status: "MEMBER",
    admin: false,
  };
  const marina = aProfile({ code: "P0000007", joined: "2024-03-02", name: "Marina", about: "Friday games." });
  const real = window.fetch;
  window.fetch = async (input) => {
    const path = new URL(String(input), location.origin).pathname;
    if (path === "/api/me") return Response.json(me);
    if (path.endsWith("/comments")) return Response.json({ on: true, count: 0, comments: [] });
    return Response.json(marina);
  };
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta = {
  title: "Profile/Screen",
  component: ProfileScreen,
  args: { place: "alone" },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/u/P0000007"]}>
        <AuthProvider>
          <Routes>
            <Route path="/u/:code" element={<Story />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ProfileScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone's profile at its address, alone. */
export const SomeonesAlone: Story = { beforeEach: () => answerWith() };
