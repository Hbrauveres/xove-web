import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProfileCropZoom } from "./profile-crop-zoom.component";

const meta = {
  title: "Profile/ProfileCropZoom",
  component: ProfileCropZoom,
  args: { zoom: 1.4, onZoom: fn() },
} satisfies Meta<typeof ProfileCropZoom>;

export default meta;
export const Zoomed: StoryObj<typeof meta> = {};
/** No photo yet: greyed. */
export const NoPhoto: StoryObj<typeof meta> = { args: { zoom: 1, disabled: true } };
