import type { Meta, StoryObj } from "@storybook/react-vite";
import { StageWatchersPill } from "./stage-watchers-pill.component";

const meta = {
  title: "Room/Stage watchers pill",
  component: StageWatchersPill,
  args: {
    watchers: [
      { id: "P0000010", name: "Veres", hue: 20, online: true },
      { id: "P0000011", name: "Rafa", hue: 160, online: true },
      { id: "P0000012", name: "Ana", hue: 300, online: true },
    ],
    sharerName: "Marina",
    meId: "P0000010",
    onProfile: () => {},
  },
} satisfies Meta<typeof StageWatchersPill>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three watching: their faces and how many; pressed, the list opens. */
export const Three: Story = {};
