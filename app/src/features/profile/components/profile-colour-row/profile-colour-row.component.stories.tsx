import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileColourRow } from "./profile-colour-row.component";

const meta = {
  title: "Profile/Colour row",
  component: ProfileColourRow,
  args: {
    index: 0,
    colour: { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
    locks: { colour: false, strength: false, place: false },
    unused: false,
    plain: false,
    onColour: () => undefined,
    onStrength: () => undefined,
    onLock: () => undefined,
  },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--colour-picker-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileColourRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A colour in use. */
export const InUse: Story = {};
/** Its colour and strength kept: both locks shut, white. */
export const Locked: Story = { args: { locks: { colour: true, strength: true, place: false } } };
/** One colour: a plain banner, the strength greyed. */
export const Plain: Story = { args: { plain: true } };
/** Past the Palette's count: greyed in place. */
export const Unused: Story = { args: { index: 2, unused: true } };
