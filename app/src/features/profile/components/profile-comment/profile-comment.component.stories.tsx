import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileComment } from "./profile-comment.component";

const meta = {
  title: "Profile/Comment",
  component: ProfileComment,
  args: {
    comment: {
      code: "C0000001",
      author: "P0000002",
      name: "Gabriela",
      picture: null,
      text: "Friday's stream was the best one yet. Same time next week?",
      at: "2026-12-04T10:00:00Z",
      canDelete: true,
      replies: [],
    },
    onReply: () => {},
    onDelete: () => {},
  },
} satisfies Meta<typeof ProfileComment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comment: Story = {};
/** A reply, under its comment. */
export const Reply: Story = { args: { reply: true } };
