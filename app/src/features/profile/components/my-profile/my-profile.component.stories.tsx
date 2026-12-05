import type { Meta, StoryObj } from "@storybook/react-vite";
import { aProfile } from "@testing/factories/profile.factory";
import { MyProfile } from "./my-profile.component";

/** The API, as far as my profile asks it. */
function answerWith() {
  const mine = {
    profile: aProfile({
      code: "K7Q4M2XP",
      joined: "2024-01-15",
      name: "Veres",
      about: "Building Xovê.",
      previousNames: ["Henrique", "hbrauveres"],
      accounts: [
        { network: "TWITCH", handle: "veres_live", url: "https://twitch.tv/veres_live" },
        { network: "DISCORD", handle: "veres", url: null },
      ],
    }),
    nameChangesLeft: 3,
    nextNameChangeAt: null,
  };
  const real = window.fetch;
  // My profile, and no comments yet.
  window.fetch = async (input) =>
    String(input).endsWith("/comments") ? Response.json({ on: true, count: 0, comments: [] }) : Response.json(mine);
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta = {
  title: "Profile/My profile",
  component: MyProfile,
  args: { place: "layer" },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof MyProfile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As others see it; each piece edited where it is (point at it), and the switch on my comments. */
export const View: Story = { beforeEach: () => answerWith() };
