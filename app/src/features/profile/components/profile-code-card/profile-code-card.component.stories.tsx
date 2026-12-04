import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileCodeCard } from "./profile-code-card.component";

const meta = {
  title: "Profile/Profile code card",
  component: ProfileCodeCard,
  args: { name: "Marina", code: "K7Q4M2XP", mine: false },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--profile-side-column)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileCodeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Someones: Story = {};
