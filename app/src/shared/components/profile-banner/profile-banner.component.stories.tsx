import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBanner } from "./profile-banner.component";

const meta = {
  title: "Shared/Profile banner",
  component: ProfileBanner,
  args: { banner: null, code: "K3TQ9XWA", hue: 320, size: "card" },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--dropdown-width)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No banner: the one drawn from the person's colour and code, fading under the name. */
export const None: Story = {};
/** On a page. */
export const Page: Story = { args: { size: "page", hue: 150 } };
/** Behind a profile screen's top, drawn for someone else. */
export const Screen: Story = {
  args: { size: "screen", code: "T9RB3NQV", hue: 265 },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", width: "var(--admin-width)", height: "var(--profile-banner-screen)" }}>
        <Story />
      </div>
    ),
  ],
};
