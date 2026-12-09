import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "./face.component";
import type { FaceProps } from "./types/face.types";

const meta = {
  title: "Shared/Face",
  component: Face,
  args: { name: "Marina", hue: 12, size: 32 },
} satisfies Meta<FaceProps>;

export default meta;
type Story = StoryObj<FaceProps>;

/** In the room: the person's colour and initial. */
export const InTheRoom: Story = {};
/** Live, with the ring around the face (the people drawer). */
export const Live: Story = { args: { size: 30, onAir: true } };
/** Live, the ring inside the edge (who's on the stage). */
export const LiveInside: Story = { args: { size: 52, onAir: true, ring: "inside" } };
/** Live, my voice being sent: the ring green, at the same width, glowing. */
export const LiveTalking: Story = { args: { size: 30, onAir: true, talking: true } };
/** Live, inside the edge, my voice being sent. */
export const LiveInsideTalking: Story = { args: { size: 52, onAir: true, ring: "inside", talking: true } };
/** The smallest, in a preview. */
export const Small: Story = { args: { size: 16 } };
/** On the account's pages, with no photo: the initial in the accent. */
export const AccountInitial: Story = { args: { name: "Sam Rocha", hue: undefined, size: 36 } };

/** On the pages before the room: a rounded square with two initials. */
export const Tile: Story = { args: { look: "tile", name: "Henrique Brauveres" } };
