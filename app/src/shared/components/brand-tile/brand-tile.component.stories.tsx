import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandTile } from "./brand-tile.component";

const meta = {
  title: "Shared/Brand tile",
  component: BrandTile,
  args: { network: "INSTAGRAM", size: "sm" },
} satisfies Meta<typeof BrandTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On a profile's row. */
export const Small: Story = {};
/** In a list of accounts. */
export const Medium: Story = { args: { network: "TWITCH", size: "md" } };
/** Xbox: the one drawn here, not from Simple Icons. */
export const Xbox: Story = { args: { network: "XBOX" } };
