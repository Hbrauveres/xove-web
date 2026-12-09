import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountWindows } from "./profile-account-windows.component";

const steam = { network: "STEAM" as const, handle: "henrique.b", url: "https://steamcommunity.com/id/henrique.b" };

const meta = {
  title: "Profile/Account windows",
  component: ProfileAccountWindows,
  args: {
    open: null,
    asking: null,
    taken: ["STEAM"],
    onClose: () => {},
    onDone: () => {},
    onRemove: () => {},
    onKeep: () => {},
  },
} satisfies Meta<typeof ProfileAccountWindows>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A new account's dialog. */
export const Adding: Story = { args: { open: "new" } };
/** An account's dialog, to change it. */
export const Changing: Story = { args: { open: steam } };
/** The question before one goes. */
export const Asking: Story = { args: { asking: steam } };
