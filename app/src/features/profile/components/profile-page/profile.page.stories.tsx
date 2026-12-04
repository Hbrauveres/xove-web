import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfilePage } from "./profile.page";

/** The API, as far as my profile asks it. */
function answerWith(edit: boolean) {
  const mine = {
    profile: aProfile({
      code: "K7Q4M2XP",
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
  window.fetch = async () => Response.json(mine);
  history.replaceState(null, "", edit ? "?edit" : "?");
  // The next story gets the real fetch back.
  return () => {
    window.fetch = real;
  };
}

const meta: Meta<typeof ProfilePage> = {
  title: "Profile/My page",
  component: ProfilePage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={[parameters.path ?? "/profile"]}>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProfilePage>;

/** As others see it, with Edit profile. */
export const View: Story = { beforeEach: () => answerWith(false) };
/** Edit mode. */
export const Edit: Story = { beforeEach: () => answerWith(true), parameters: { path: "/profile?edit" } };
