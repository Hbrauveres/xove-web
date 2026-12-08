import type { Meta, StoryObj } from "@storybook/react-vite";
import { EntryMark } from "./entry-mark.component";

const meta = {
  title: "Shared/Entry mark",
  component: EntryMark,
} satisfies Meta<typeof EntryMark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On top of a card. */
export const Plain: Story = {};
/** Beside "only on", at the headline's size. */
export const Lit: Story = {
  args: { lit: true },
  decorators: [
    (Story) => (
      <span style={{ fontSize: 84 }}>
        <Story />
      </span>
    ),
  ],
};
