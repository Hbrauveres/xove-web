import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderActivityRow } from "./header-activity-row.component";

const meta = {
  title: "Room/Header activity row",
  component: HeaderActivityRow,
  args: {
    who: "Ana",
    what: "joined",
    icon: "joined",
    face: { name: "Ana", hue: 200, photo: null },
    ago: "2 min",
    unseen: false,
    act: null,
  },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--card-width)", background: "var(--surface)", padding: "var(--space-2)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HeaderActivityRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Something that happened, as plain text. */
export const Plain: Story = {};
/** Not seen yet: a red dot beside it. */
export const Unseen: Story = { args: { unseen: true } };
/** A live stream's start: a button, WATCH at its end. */
export const Watch: Story = {
  args: {
    what: "started sharing",
    icon: "stream-screen",
    act: "WATCH",
    press: { label: "Ana started sharing, 2 min: watch", onPress: () => {} },
  },
};
/** The stream on my stage: Watching, with the eye. */
export const Watching: Story = {
  args: { ...Watch.args, act: "WATCHING", press: { label: "Ana started sharing: watching", onPress: () => {} } },
};
/** No one did it: the event's icon alone. */
export const Reconnected: Story = { args: { who: null, what: "Reconnected", icon: "reconnected", face: null } };
/** A long name: capped on its line, whole in its tooltip on a rest. */
export const LongName: Story = { args: { who: "Maria Eduarda Albuquerque Santos" } };
