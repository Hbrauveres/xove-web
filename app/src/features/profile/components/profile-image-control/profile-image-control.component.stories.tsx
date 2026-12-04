import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { ProfileImageControl } from "./profile-image-control.component";

const meta = {
  title: "Profile/Image control",
  component: ProfileImageControl,
  args: {
    kind: "picture",
    set: true,
    preview: <Face name="Marina" hue={95} size={140} />,
    onUpload: async () => {},
    onRemove: async () => {},
  },
} satisfies Meta<typeof ProfileImageControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hidden until its image is pointed at; focus it (Tab) to see it, press it for the popup. */
export const Picture: Story = {};
/** The banner's. */
export const Banner: Story = { args: { kind: "banner" } };
