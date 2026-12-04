import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBanner } from "./profile-banner.component";

const meta: Meta<typeof ProfileBanner> = {
  title: "Shared/Profile banner",
  component: ProfileBanner,
  decorators: [
    (Story) => (
      <div style={{ width: "var(--dropdown-width)" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProfileBanner>;

const behindAScreen: Story["decorators"] = [
  (Story) => (
    <div style={{ position: "relative", width: "var(--admin-width)", height: "23.75rem" }}>
      <Story />
    </div>
  ),
];

/** No banner: the one drawn from the person's colour and code, fading under the name. */
export const None: Story = { render: () => <ProfileBanner banner={null} code="K3TQ9XWA" hue={320} size="card" /> };
/** On a page. */
export const Page: Story = { render: () => <ProfileBanner banner={null} code="K3TQ9XWA" hue={150} size="page" /> };
/** Behind a profile screen's top, drawn for someone else. */
export const Screen: Story = {
  render: () => <ProfileBanner banner={null} code="T9RB3NQV" hue={265} size="screen" />,
  decorators: behindAScreen,
};
/** Behind Admin's top: a screen with no person, its own dark red ground. */
export const AdminGround: Story = {
  render: () => <ProfileBanner ground="var(--admin-banner)" size="screen" />,
  decorators: behindAScreen,
};
