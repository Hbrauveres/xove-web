import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { HeaderFrame } from "./header-frame.component";

const meta = {
  title: "Room/Header frame",
  component: HeaderFrame,
  args: { children: <span>Buttons</span> },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof HeaderFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In the room. */
export const InTheRoom: Story = {};

/** On a screen alone: floating, with its fade. */
export const Alone: Story = { args: { alone: true } };
