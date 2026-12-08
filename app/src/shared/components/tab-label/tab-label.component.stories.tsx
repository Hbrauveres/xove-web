import type { Meta, StoryObj } from "@storybook/react-vite";
import { TabLabel } from "./tab-label.component";

const meta = {
  title: "Shared/Tab label",
  component: TabLabel,
  args: { tab: { key: "people", label: "People", count: 12 }, iconSize: 20 },
} satisfies Meta<typeof TabLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Words and a count, a drawer's tab. */
export const WithACount: Story = {};
/** An icon over its words, live. */
export const LiveWithAnIcon: Story = {
  args: { tab: { key: "screen", label: "Screen", icon: "screen-share", live: true } },
};
