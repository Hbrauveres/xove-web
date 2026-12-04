import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountList } from "./profile-account-list.component";

const accounts = [
  { network: "TWITCH" as const, handle: "veres_live", url: "https://twitch.tv/veres_live" },
  { network: "GITHUB" as const, handle: "Hbrauveres", url: "https://github.com/Hbrauveres" },
  { network: "STEAM" as const, handle: "Veres", url: "https://steamcommunity.com/id/veres" },
  { network: "DISCORD" as const, handle: "veres", url: null },
  { network: "YOUTUBE" as const, handle: "@veresplays", url: "https://youtube.com/@veresplays" },
  { network: "BLUESKY" as const, handle: "veres.bsky.social", url: "https://bsky.app/profile/veres.bsky.social" },
];

const meta = {
  title: "Profile/Account list",
  component: ProfileAccountList,
  args: { accounts, onChange: () => {} },
  decorators: [(Story) => <div style={{ width: "var(--card-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileAccountList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Six: a line where the popup stops. */
export const Six: Story = {};
/** None yet. */
export const Empty: Story = { args: { accounts: [] } };
