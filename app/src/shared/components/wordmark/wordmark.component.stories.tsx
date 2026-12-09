import type { Meta, StoryObj } from "@storybook/react-vite";
import { Wordmark } from "./wordmark.component";
import type { WordmarkProps } from "./types/mark.types";

const meta = {
  title: "Shared/Wordmark",
  component: Wordmark,
  args: { height: 40 },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-6)", background: "var(--ground)", color: "var(--text)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<WordmarkProps>;

export default meta;
type Story = StoryObj<WordmarkProps>;

export const Full: Story = {};
export const Icon: Story = { args: { variant: "icon", height: 64 } };

/** The next version's symbol, on the pages before the room: sized by its page. */
export const Entry: Story = { args: { variant: "entry" } };
