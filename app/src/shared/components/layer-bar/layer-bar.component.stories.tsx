import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayerBar } from "./layer-bar.component";

const meta = {
  title: "Shared/Layer bar",
  component: LayerBar,
  args: { headingId: "where", title: "Marina", onBack: () => {} },
} satisfies Meta<typeof LayerBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Over a profile's banner: glass, the arrow, the name, Esc. */
export const OverABanner: Story = {};
