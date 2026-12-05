import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBannerImage } from "./profile-banner-image.component";

const none = () => undefined;

const meta = {
  title: "Profile/Banner image",
  component: ProfileBannerImage,
  args: { picture: null, image: null, cropper: { current: null }, onChoose: none, onRemove: none },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "var(--dropdown-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileBannerImage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No picture yet. */
export const NoPicture: Story = {};
/** A picture kept: Change or Remove. */
export const WithPicture: Story = { args: { picture: "/api/people/K7Q4M2XP/banner?v=2" } };
