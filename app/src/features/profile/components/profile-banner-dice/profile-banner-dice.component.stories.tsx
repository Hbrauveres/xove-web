import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBannerDice } from "./profile-banner-dice.component";

const open = { colour: false, strength: false, place: false };
const kept = { colour: true, strength: true, place: true };
const colours = [
  { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
  { colour: "#e0744a", strength: 80, x: 70, y: 40 },
  { colour: "#c23d78", strength: 55, x: 45, y: 60 },
];

const meta = {
  title: "Profile/Banner dice",
  component: ProfileBannerDice,
  args: { palette: { count: 2, colours, locks: [open, open, open] }, onRoll: () => {} },
} satisfies Meta<typeof ProfileBannerDice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Something to roll. */
export const Rolls: Story = {};
/** Everything in use kept: greyed, saying why. */
export const EverythingKept: Story = { args: { palette: { count: 2, colours, locks: [kept, kept, open] } } };
