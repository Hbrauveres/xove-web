import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileEmptyBox } from "./profile-empty-box.component";

const meta = {
  title: "Profile/Empty box",
  component: ProfileEmptyBox,
  args: {
    title: "Find me on",
    line: "Where friends can find you: Steam, Discord, Twitch…",
    add: "Add an account",
    onAdd: () => {},
  },
} satisfies Meta<typeof ProfileEmptyBox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A section of its own, not set yet. */
export const Section: Story = {};

/** Under the name: About, not written yet. */
export const Inline: Story = {
  args: { title: undefined, line: "A line about you, for friends who find you.", add: "Add a line" },
};
