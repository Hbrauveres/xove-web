import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileComments } from "./profile-comments.component";

/** Reads the comments from the API: in Storybook it shows its loading and failed states. */
const meta = {
  title: "Profile/Comments",
  component: ProfileComments,
  args: { code: "P0000002", ownerName: "Marina", mine: false },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--admin-width)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileComments>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Someones: Story = {};
