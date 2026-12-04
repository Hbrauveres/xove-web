import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCard } from "./profile-card.component";

const meta = {
  title: "Shared/Profile card",
  component: ProfileCard,
  args: {
    mine: false,
    onOpen: () => {},
    profile: {
      code: "K7Q4M2XP",
      name: "Marina",
      previousNames: ["Mari", "marina_v"],
      about: "Plays too much Valorant. Ask me about mechanical keyboards.",
      accounts: [
        { network: "INSTAGRAM", handle: "@marina", url: "https://instagram.com/marina" },
        { network: "X", handle: "@marina", url: "https://x.com/marina" },
        { network: "STEAM", handle: "marina", url: null },
        { network: "DISCORD", handle: "marina", url: null },
        { network: "XBOX", handle: "Marina", url: null },
        { network: "GITHUB", handle: "marina", url: "https://github.com/marina" },
        { network: "REDDIT", handle: "u/marina", url: null },
      ],
      picture: null,
      banner: null,
    },
  },
  decorators: [
    (Story) => (
      <div
        style={{
          width: "var(--dropdown-width)",
          background: "var(--surface)",
          borderRadius: "var(--radius-4)",
          overflow: "hidden",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone with everything: previous names, About, 7 accounts (5, then "+2"). */
export const Full: Story = {};
/** Someone with only a name. */
export const Plain: Story = {
  args: {
    profile: {
      code: "Q3RA7HXN",
      name: "Rafa",
      previousNames: [],
      about: null,
      accounts: [],
      picture: null,
      banner: null,
    },
  },
};
/** My own: the pencil. */
export const Mine: Story = { args: { mine: true } };
