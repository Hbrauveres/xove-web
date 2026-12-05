import type { Meta, StoryObj } from "@storybook/react-vite";
import { LockButton } from "./lock-button.component";

const meta = {
  title: "Shared/Lock button",
  component: LockButton,
  args: { label: "Keep colour 1", locked: false, onToggle: () => undefined },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LockButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
export const Locked: Story = { args: { locked: true } };
/** What it keeps isn't in use (a colour past the Palette's count). */
export const Unused: Story = { args: { label: "Keep colour 3", disabled: true } };
