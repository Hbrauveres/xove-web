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

/** Saved colours, shown instead of a kept picture: saved as Bars (an older kind), drawn as the blend. */
export const Colours: Story = {
  render: () => (
    <ProfileBanner
      banner={null}
      colours={{
        type: "bars",
        colours: [
          { colour: "#7b3fd6", strength: 70, x: 12, y: 80 },
          { colour: "#c23d78", strength: 55, x: 50, y: 50 },
          { colour: "#e0744a", strength: 80, x: 88, y: 20 },
        ],
      }}
      shows="colours"
      code="K3TQ9XWA"
      hue={320}
      size="screen"
    />
  ),
};

/** Light colours: drawn as picked, white as white, the fade under the name darker over them. */
export const LightColours: Story = {
  render: () => (
    <ProfileBanner
      banner={null}
      colours={{
        type: "spots",
        colours: [
          { colour: "#ffffff", strength: 70, x: 15, y: 70 },
          { colour: "#f7a6c1", strength: 60, x: 50, y: 40 },
          { colour: "#6a4cff", strength: 80, x: 85, y: 30 },
        ],
      }}
      shows="colours"
      code="K3TQ9XWA"
      hue={320}
      size="screen"
    />
  ),
  decorators: behindAScreen,
};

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
