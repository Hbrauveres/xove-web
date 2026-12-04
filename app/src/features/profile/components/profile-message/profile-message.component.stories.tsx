import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileMessage } from "./profile-message.component";

const meta = {
  title: "Profile/Message",
  component: ProfileMessage,
  args: { text: "No one has this code", heading: true },
} satisfies Meta<typeof ProfileMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoOne: Story = {};
