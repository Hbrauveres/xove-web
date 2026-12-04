import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileImageControl } from "./profile-image-control.component";

const meta = {
  title: "Profile/Image control",
  component: ProfileImageControl,
  args: { kind: "banner", set: true, onUpload: async () => {}, onRemove: async () => {} },
} satisfies Meta<typeof ProfileImageControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A banner set: Change and Remove. */
export const Set: Story = {};
/** No picture yet: Change alone. */
export const Unset: Story = { args: { kind: "picture", set: false } };
