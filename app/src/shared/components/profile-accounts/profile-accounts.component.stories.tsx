import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccounts } from "./profile-accounts.component";

const meta = {
  title: "Shared/Profile accounts",
  component: ProfileAccounts,
  args: {
    owner: "Marina",
    accounts: [
      { network: "INSTAGRAM", handle: "@marina", url: "https://instagram.com/marina" },
      { network: "X", handle: "@marina", url: "https://x.com/marina" },
      { network: "STEAM", handle: "marina", url: null },
      { network: "DISCORD", handle: "marina", url: null },
      { network: "XBOX", handle: "Marina", url: null },
      { network: "GITHUB", handle: "marina", url: "https://github.com/marina" },
      { network: "REDDIT", handle: "u/marina", url: null },
    ],
  },
} satisfies Meta<typeof ProfileAccounts>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On a page: every account. */
export const All: Story = {};
/** In the popup: the first 5, then "+2", which opens the full profile. */
export const FirstFive: Story = { args: { limit: 5, onMore: () => {} } };
/** On a page: a row each, the tile, the name there and the network. */
export const Rows: Story = { args: { layout: "rows" } };
