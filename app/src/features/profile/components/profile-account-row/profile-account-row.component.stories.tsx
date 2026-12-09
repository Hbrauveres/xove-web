import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountRow } from "./profile-account-row.component";

const meta = {
  title: "Profile/Account row",
  component: ProfileAccountRow,
  args: {
    account: { network: "TWITCH", handle: "veres_live", url: "https://twitch.tv/veres_live" },
    place: 1,
    of: 3,
    pastPopup: false,
    ordering: false,
    shift: { y: 0, held: false, snap: false },
    grip: { onPointerDown: () => {}, onPointerMove: () => {}, onPointerUp: () => {}, onKeyDown: () => {} },
    onChange: () => {},
    onRemove: () => {},
  },
  decorators: [(Story) => <ul style={{ width: "var(--card-width)", listStyle: "none", padding: 0 }}>{<Story />}</ul>],
} satisfies Meta<typeof ProfileAccountRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With a link. */
export const Linked: Story = {};
/** Without one: a click on the page copies the name. */
export const NoLink: Story = { args: { account: { network: "DISCORD", handle: "veres", url: null } } };
/** While ordering: the whole row moves it, its grip at the end, no change or remove. */
export const Ordering: Story = { args: { ordering: true } };
/** Held while ordering: lifted, a touch larger, on its shadow. */
export const Held: Story = { args: { ordering: true, shift: { y: 0, held: true, snap: false } } };
