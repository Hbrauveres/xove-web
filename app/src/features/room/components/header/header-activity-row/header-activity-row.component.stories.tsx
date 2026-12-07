import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderActivityRow } from "./header-activity-row.component";

const meta = {
  title: "Room/Header activity row",
  component: HeaderActivityRow,
  args: { who: "Ana", what: "joined", icon: "joined", isStream: false, ago: "2 min", unseen: false, act: null },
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
/** Not seen yet: highlighted. */
export const Unseen: Story = { args: { unseen: true } };
/** A live stream's start: a button, WATCH at its end. */
export const Watch: Story = {
  args: {
    what: "started sharing",
    icon: "stream-screen",
    isStream: true,
    act: "WATCH",
    press: { label: "Ana started sharing, 2 min: watch", onPress: () => {} },
  },
};
/** The stream on my stage: WATCHING. */
export const Watching: Story = {
  args: { ...Watch.args, act: "WATCHING", press: { label: "Ana started sharing: watching", onPress: () => {} } },
};
/** A long name: capped inside its sentence, whole in its tooltip on a rest. */
export const LongName: Story = { args: { who: "Maria Eduarda Albuquerque Santos" } };
