import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { StageWatchersList } from "./stage-watchers-list.component";

const names = ["Veres", "Rafa", "Ana", "Bruno", "Carla", "Diego", "Duda", "Felipe", "Gabi", "Iago", "Julia", "Leo"];
const watchers = names.map((name, i) => ({ id: `P00000${10 + i}`, name, hue: i * 40, online: true }));

const meta = {
  title: "Room/Stage watchers list",
  component: StageWatchersList,
  args: {
    open: true,
    onClose: () => {},
    anchor: createRef(),
    sharerName: "Marina",
    watchers: watchers.slice(0, 3),
    meId: "P0000010",
    onProfile: () => {},
  },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: "var(--search-results-height)", display: "flex", alignItems: "end" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StageWatchersList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A few: just the list, me first. */
export const Few: Story = {};
/** Many: a field to find a name, and the list scrolls. */
export const Many: Story = { args: { watchers } };
