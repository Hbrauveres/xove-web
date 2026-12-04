import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCommentBox } from "./profile-comment-box.component";

const meta = {
  title: "Profile/Comment box",
  component: ProfileCommentBox,
  args: { placeholder: "Write something to Marina…", onSend: async () => null, onClose: () => {} },
} satisfies Meta<typeof ProfileCommentBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
