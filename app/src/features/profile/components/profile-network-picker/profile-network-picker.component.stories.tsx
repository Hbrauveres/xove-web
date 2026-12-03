import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileNetworkPicker } from "./profile-network-picker.component";

const meta = {
  title: "Profile/Network picker",
  component: ProfileNetworkPicker,
  args: { picked: "YOUTUBE", taken: ["TWITCH", "STEAM", "DISCORD", "GITHUB"], onPick: () => {} },
  decorators: [(Story) => <div style={{ width: "var(--profile-dialog-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileNetworkPicker>;

export default meta;

/** YouTube picked; the ones already added greyed. */
export const Picked: StoryObj<typeof meta> = {};
