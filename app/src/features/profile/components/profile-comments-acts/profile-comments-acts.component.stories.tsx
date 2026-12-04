import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCommentsActs } from "./profile-comments-acts.component";

const meta = {
  title: "Profile/Comments acts",
  component: ProfileCommentsActs,
  args: { canTurn: true, on: true, writing: false, onTurn: () => {}, onWrite: () => {} },
} satisfies Meta<typeof ProfileCommentsActs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On my own: Leave a comment, then the "…" with the section's options. */
export const Mine: Story = {};

/** On someone's: Leave a comment only. */
export const Theirs: Story = { args: { canTurn: false } };
