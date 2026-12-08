import type { Meta, StoryObj } from "@storybook/react-vite";
import { aSharer } from "@testing/factories/sharer.factory";
import { PeopleLiveLine } from "./people-live-line.component";

const meta = {
  title: "Room/People live line",
  component: PeopleLiveLine,
  args: { sharer: aSharer({ id: "P0000002", name: "Marina", since: Date.now() - 4_363_000 }) },
} satisfies Meta<typeof PeopleLiveLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Screen: Story = {};
