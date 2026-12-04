import type { Meta, StoryObj } from "@storybook/react-vite";
import { AdminHead } from "./admin-head.component";

const meta = {
  title: "Admin/Head",
  component: AdminHead,
  args: { place: "layer", waiting: 1, members: 3 },
} satisfies Meta<typeof AdminHead>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Over the room: its banner behind the layer's bar, the shield, the title and the counts. */
export const OverTheRoom: Story = {};

/** While the lists are read: the title alone. */
export const Reading: Story = { args: { waiting: undefined, members: undefined } };
