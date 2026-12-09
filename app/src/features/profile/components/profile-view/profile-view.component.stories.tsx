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
  joined: "2024-01-15",
});

const meta = {
  title: "Profile/View",
  component: ProfileView,
  args: { profile: marina, mine: false, place: "layer" },
  // As wide as a layer can be, so its columns have room to sit side by side.
  decorators: [(Story) => <div style={{ width: "var(--admin-width)", position: "relative" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone's page. */
export const Someone: Story = {};
/** Mine, with no pieces given: as others see it, with an × on my previous names. */
export const Mine: Story = { args: { mine: true, onHideName: () => {}, onHideAll: () => {} } };
/** A plain profile: no banner, About or accounts. */
export const Plain: Story = { args: { profile: aProfile({ name: "Rafa" }) } };
/** Opened alone: the banner from the screen's very top. */
export const Alone: Story = { args: { place: "alone" } };
/** Too little room for both columns (a zoomed-in browser): Find me on and the code, then Comments, stacked. */
export const Stacked: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "var(--measure-60)" }}>
        <Story />
      </div>
    ),
  ],
};
