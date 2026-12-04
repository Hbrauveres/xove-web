import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { ProfileImageLook } from "./profile-image-look.component";

const meta = {
  title: "Profile/Image look",
  component: ProfileImageLook,
  args: {
    kind: "picture",
    preview: <Face name="Marina" hue={95} size={140} />,
    set: true,
    asking: false,
    onChoose: () => {},
    onAsk: () => {},
  },
} satisfies Meta<typeof ProfileImageLook>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The picture with its acts. */
export const Acts: Story = {};
/** Asking before removing it. */
export const Asking: Story = { args: { asking: true } };
