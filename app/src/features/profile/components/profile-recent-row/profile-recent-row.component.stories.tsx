import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import type { RecentImage } from "@services/xove-api-service";
import { ProfileRecentRow } from "./profile-recent-row.component";

/** A small copy drawn in the browser: one colour, for the story. */
const tint = (colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="3" height="1"><rect width="3" height="1" fill="${colour}"/></svg>`)}`;
const recent = (code: string, colour: string, inUse = false): RecentImage => ({
  code,
  width: 1200,
  height: 800,
  crop: { x: 0, y: 0, w: 800, h: 800 },
  inUse,
  original: tint(colour),
  cut: tint(colour),
});
const list = [recent("A", "#7d5fd3", true), recent("B", "#d36f5f"), recent("C", "#5fa8d3")];

const meta = {
  title: "Profile/Recent row",
  component: ProfileRecentRow,
  args: { kind: "picture", list, shown: "A", onAdd: fn(), onPick: fn(), onForget: fn() },
} satisfies Meta<typeof ProfileRecentRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Recent pictures: circles, the one in the editor ringed. */
export const Pictures: Story = {};
/** Recent banners: wide rectangles. */
export const Banners: Story = { args: { kind: "banner" } };
