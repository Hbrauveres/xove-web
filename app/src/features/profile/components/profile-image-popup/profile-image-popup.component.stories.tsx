import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileImagePopup } from "./profile-image-popup.component";

const meta = {
  title: "Profile/Image popup",
  component: ProfileImagePopup,
  args: {
    kind: "picture",
    preview: <Face name="Marina" hue={95} size={140} />,
    set: true,
    onUpload: async () => {},
    onRemove: async () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof ProfileImagePopup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** My picture: choose a new one, or remove it. */
export const Picture: Story = {};

/** No picture chosen yet: only Choose. */
export const NoPicture: Story = { args: { set: false } };

/** My banner, wide. */
export const Banner: Story = {
  args: { kind: "banner", preview: <ProfileBanner banner={null} code="P0000002" hue={95} size="screen" /> },
};
