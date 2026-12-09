import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileSetUpTile } from "./profile-set-up-tile.component";

const meta = {
  title: "Profile/Set up tile",
  component: ProfileSetUpTile,
  args: { kind: "picture", label: "Picture", words: "Just your initial", set: false, thumb: null, onOpen: () => {} },
} satisfies Meta<typeof ProfileSetUpTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As it started: dashed. */
export const AsItStarted: Story = {};
/** Set: solid. */
export const Set: Story = { args: { words: "Your photo", set: true } };
