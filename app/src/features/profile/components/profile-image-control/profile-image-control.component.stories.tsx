import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { ProfileImagePopup } from "../profile-image-popup";
import { ProfileImageControl } from "./profile-image-control.component";

const meta = {
  title: "Profile/Image control",
  component: ProfileImageControl,
  args: {
    label: "Change your picture",
    window: (close) => (
      <ProfileImagePopup
        kind="picture"
        set
        preview={<Face name="Marina" hue={95} size={140} />}
        onUpload={async () => {}}
        onRemove={async () => {}}
        onClose={close}
      />
    ),
  },
} satisfies Meta<typeof ProfileImageControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hidden until its image is pointed at; focus it (Tab) to see it, press it for the popup. */
export const Picture: Story = {};
