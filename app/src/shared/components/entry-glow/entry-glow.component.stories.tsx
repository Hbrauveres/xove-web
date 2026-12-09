import type { Meta, StoryObj } from "@storybook/react-vite";
import { EntryGlow } from "./entry-glow.component";

const meta = {
  title: "Entry/Glow",
  component: EntryGlow,
  args: { paint: "linear-gradient(90deg, #7b3fd6, #e0744a)" },
  decorators: [(Story) => <div style={{ position: "relative", height: 300, marginTop: 80 }}>{Story()}</div>],
} satisfies Meta<typeof EntryGlow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A banner's paint, glowing. */
export const Paint: Story = {};
