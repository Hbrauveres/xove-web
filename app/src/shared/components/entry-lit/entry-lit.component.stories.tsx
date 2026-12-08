import type { Meta, StoryObj } from "@storybook/react-vite";
import { EntryLit } from "./entry-lit.component";

const meta = {
  title: "Shared/Entry lit",
  component: EntryLit,
  args: { beat: "live", children: "LIVE" },
} satisfies Meta<typeof EntryLit>;

export default meta;
type Story = StoryObj<typeof meta>;

/** LIVE's beat. */
export const Live: Story = {};
/** The mark's beat. */
export const Mark: Story = { args: { beat: "mark" } };
