import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAccountRow } from "./profile-account-row.component";

/** What a row is given while ordering: it moves when held and dragged, or with the arrow keys. */
const GRIP = {
  onPointerDown: () => {},
  onPointerMove: () => {},
  onPointerUp: () => {},
  onPointerCancel: () => {},
  onKeyDown: () => {},
};

const meta = {
  title: "Profile/Account row",
  component: ProfileAccountRow,
  args: {
    account: { network: "TWITCH", handle: "veres_live", url: "https://twitch.tv/veres_live" },
    place: 1,
    of: 3,
    pastPopup: false,
    shift: { y: 0, held: false, settling: false, snap: false },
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
export const Ordering: Story = { args: { grip: GRIP } };
/** Let go, gliding into its place: still above the others and solid. */
export const Settling: Story = { args: { grip: GRIP, shift: { y: 0, held: false, settling: true, snap: false } } };
/** Held while ordering: lifted, a touch larger, on its shadow. */
export const Held: Story = { args: { grip: GRIP, shift: { y: 0, held: true, settling: false, snap: false } } };
