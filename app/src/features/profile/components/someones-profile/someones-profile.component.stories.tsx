import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { aProfile } from "@testing/factories/profile.factory";
import { SomeonesProfile } from "./someones-profile.component";

/** The API, as far as someone's profile asks it: the profile, and its comments. */
function answerWith() {
  const marina = aProfile({
    code: "P0000007",
    joined: "2024-03-02",
    name: "Marina",
    about: "Friday games.",
    accounts: [{ network: "STEAM", handle: "marina", url: null }],
  });
  const real = window.fetch;
  window.fetch = async (input) =>
    String(input).endsWith("/comments") ? Response.json({ on: true, count: 0, comments: [] }) : Response.json(marina);
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta = {
  title: "Profile/Someone's profile",
  component: SomeonesProfile,
  args: { code: "P0000007", place: "layer" },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof SomeonesProfile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Read-only: no Edit profile, no switch on the comments. */
export const ReadOnly: Story = { beforeEach: () => answerWith() };
