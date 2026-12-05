import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBannerColours } from "./profile-banner-colours.component";

const open = { colour: false, strength: false, place: false };
const kept = { colour: true, strength: true, place: true };
const colours = [
  { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
  { colour: "#e0744a", strength: 80, x: 70, y: 40 },
  { colour: "#c23d78", strength: 55, x: 45, y: 60 },
];
const none = () => undefined;

const meta = {
  title: "Profile/Banner colours",
  component: ProfileBannerColours,
  args: {
    palette: { type: "spots", count: 2, colours, locks: [open, open, open] },
    onType: none,
    onCount: none,
    onRoll: none,
    onColour: none,
    onStrength: none,
    onLock: none,
  },
  decorators: [
    (Story) => (
      <div
        style={{
          width: "var(--screen-layer-max)",
          maxWidth: "var(--dropdown-width)",
          padding: "var(--space-4)",
          background: "var(--surface)",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileBannerColours>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two colours in Spotlights; the third greyed. */
export const TwoColours: Story = {};
/** One colour: a plain banner, the Type and strength greyed. */
export const OneColour: Story = { args: { palette: { type: "spots", count: 1, colours, locks: [open, open, open] } } };
/** Bars of three. */
export const BarsOfThree: Story = { args: { palette: { type: "bars", count: 3, colours, locks: [open, open, open] } } };
/** Everything kept: the dice greyed. */
export const EverythingKept: Story = {
  args: { palette: { type: "spots", count: 2, colours, locks: [kept, kept, open] } },
};
