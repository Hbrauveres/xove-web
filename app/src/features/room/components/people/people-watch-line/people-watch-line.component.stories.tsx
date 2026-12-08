import type { Meta, StoryObj } from "@storybook/react-vite";
import { PeopleWatchLine } from "./people-watch-line.component";

const meta = {
  title: "Room/People watch line",
  component: PeopleWatchLine,
  args: { note: { words: "Watching", name: "Marina" } },
} satisfies Meta<typeof PeopleWatchLine>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Watching someone. */
export const Watching: Story = {};
/** Watching nobody. */
export const HangingAround: Story = { args: { note: { words: "Hanging around", name: null } } };
