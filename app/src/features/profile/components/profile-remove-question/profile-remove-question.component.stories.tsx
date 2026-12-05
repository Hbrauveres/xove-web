import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileRemoveQuestion } from "./profile-remove-question.component";

const meta = {
  title: "Profile/Remove question",
  component: ProfileRemoveQuestion,
  args: { what: "Steam", onConfirm: () => {}, onCancel: () => {} },
} satisfies Meta<typeof ProfileRemoveQuestion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Before an account goes from my profile. */
export const Account: Story = {};
