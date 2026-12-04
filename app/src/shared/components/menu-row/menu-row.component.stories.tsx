import type { Meta, StoryObj } from "@storybook/react-vite";
import { MenuRow } from "./menu-row.component";

const meta: Meta<typeof MenuRow> = {
  title: "Shared/Menu row",
  component: MenuRow,
  decorators: [
    (Story) => (
      <div style={{ width: "var(--settings-width)", padding: "var(--space-1-5)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof MenuRow>;

export const Action: Story = { args: { icon: "sign-out", label: "Sign out", onPick: () => undefined } };
/** Can't be used now: dimmed, and a click says why. */
export const Unavailable: Story = {
  args: {
    icon: "screen-off",
    label: "Share your screen",
    unavailable: "This browser can't share a screen",
    onPick: () => undefined,
  },
};
