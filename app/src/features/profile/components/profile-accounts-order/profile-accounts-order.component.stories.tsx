import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountsOrder } from "./profile-accounts-order.component";

const meta = {
  title: "Profile/Accounts order",
  component: ProfileAccountsOrder,
  args: { ordering: false, onStart: () => {}, onEnd: () => {} },
} satisfies Meta<typeof ProfileAccountsOrder>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: Reorder, its arrows alone, round. */
export const Rest: Story = {};
/** While ordering: Done. */
export const Ordering: Story = { args: { ordering: true } };
