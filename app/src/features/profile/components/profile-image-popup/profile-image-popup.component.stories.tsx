import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { aSkyImage, answerRecent, skyPhoto } from "@testing/factories/sky-photo.factory";
import { ProfileImagePopup } from "./profile-image-popup.component";

const meta = {
  title: "Profile/Image popup",
  component: ProfileImagePopup,
  args: {
    initial: <Face name="Marina" hue={95} size={140} />,
    onSave: async () => {},
    onRemove: async () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof ProfileImagePopup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** My picture, where I left it, with the ones I used before: drag, zoom, or pick another. */
export const Picture: Story = {
  beforeEach: answerRecent([
    aSkyImage("A", skyPhoto("#2d2766", "#f39a5b"), { inUse: true }),
    aSkyImage("B", skyPhoto("#0e3b4a", "#7fd1c7")),
    aSkyImage("C", skyPhoto("#3a1240", "#e86fa8")),
  ]),
};

/** No picture yet, and nothing used before: my initial, a click to choose one. */
export const NoPicture: Story = { beforeEach: answerRecent([]) };
