import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountDialog } from "./profile-account-dialog.component";

const meta = {
  title: "Profile/Account dialog",
  component: ProfileAccountDialog,
  args: { account: null, taken: ["TWITCH", "STEAM"], onClose: () => {}, onDone: () => {} },
} satisfies Meta<typeof ProfileAccountDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Adding one: pick the network first. */
export const Add: Story = {};
/** Changing one: its network fixed. */
export const Change: Story = {
  args: { account: { network: "YOUTUBE", handle: "@veresplays", url: "https://youtube.com/@veresplays" } },
};
