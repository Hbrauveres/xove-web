import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileActions } from "./profile-actions.component";

const meta = {
  title: "Shared/Profile actions",
  component: ProfileActions,
  args: { name: "Marina", code: "K7Q4M2XP", mine: false },
} satisfies Meta<typeof ProfileActions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone else's: copy the code, open the page. */
export const Theirs: Story = {};
/** My own: copy the code, edit. */
export const Mine: Story = { args: { name: "Veres", mine: true } };
