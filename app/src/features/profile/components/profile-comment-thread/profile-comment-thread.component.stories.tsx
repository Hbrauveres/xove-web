import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCommentThread } from "./profile-comment-thread.component";

const meta = {
  title: "Profile/Comment thread",
  component: ProfileCommentThread,
  args: {
    comment: {
      code: "C0000001",
      author: "P0000002",
      name: "Gabriela",
      picture: null,
      text: "Friday's stream was the best one yet. Same time next week?",
      at: "2026-12-04T10:00:00Z",
      canDelete: true,
      replies: [
        {
          code: "C0000002",
          author: "K7Q4M2XP",
          name: "Veres",
          picture: null,
          text: "Same time!",
          at: "2026-12-04T10:05:00Z",
          canDelete: true,
          replies: [],
        },
      ],
    },
    replying: false,
    onReply: () => {},
    onDelete: () => {},
    onSendReply: async () => null,
    onCloseReply: () => {},
  },
} satisfies Meta<typeof ProfileCommentThread>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A comment and its reply. */
export const WithAReply: Story = {};

/** Answering: the box under the thread. */
export const Replying: Story = { args: { replying: true } };
