import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBanner } from "./profile-banner.component";

const meta = {
  title: "Shared/Profile banner",
  component: ProfileBanner,
  args: { banner: null, hue: 320, size: "card" },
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

/** No banner: the person's hue, darker. */
export const None: Story = {};
/** On a page. */
export const Page: Story = { args: { size: "page", hue: 150 } };
