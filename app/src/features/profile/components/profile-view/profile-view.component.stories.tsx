import type { Meta, StoryObj } from "@storybook/react-vite";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileView } from "./profile-view.component";

const marina = aProfile({
  name: "Marina",
  about: "Plays too much Valorant. Ask me about mechanical keyboards.",
  previousNames: ["Mari", "marina.dev"],
  accounts: [
    { network: "INSTAGRAM", handle: "@marina.dev", url: "https://instagram.com/marina.dev" },
    { network: "X", handle: "@marinadev", url: "https://x.com/marinadev" },
    { network: "STEAM", handle: "Mari", url: null },
    { network: "DISCORD", handle: "marina_", url: null },
  ],
});

const meta = {
  title: "Profile/View",
  component: ProfileView,
  args: { profile: marina, mine: false },
  decorators: [(Story) => <div style={{ maxWidth: "var(--admin-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone's page. */
export const Someone: Story = {};
/** Mine: Edit profile, and an × on my previous names. */
export const Mine: Story = { args: { mine: true, onEdit: () => {}, onHideName: () => {}, onHideAll: () => {} } };
/** A plain profile: no banner, About or accounts. */
export const Plain: Story = { args: { profile: aProfile({ name: "Rafa" }) } };
