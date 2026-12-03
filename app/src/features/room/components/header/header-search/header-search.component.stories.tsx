import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderSearch } from "./header-search.component";

const meta = {
  title: "Room/Header search",
  component: HeaderSearch,
  args: { meId: "K7Q4M2XP" },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", width: "var(--card-width)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HeaderSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Folded: the magnifier on the header's glass. */
export const Folded: Story = {};
