import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCommentDelete } from "./profile-comment-delete.component";

const meta = {
  title: "Profile/Comment delete",
  component: ProfileCommentDelete,
  args: { replies: 2, onConfirm: () => {}, onCancel: () => {} },
} satisfies Meta<typeof ProfileCommentDelete>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithReplies: Story = {};
