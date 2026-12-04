import type { Meta, StoryObj } from "@storybook/react-vite";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileNameField } from "./profile-name-field.component";

const mine = (left: number) => ({
  profile: aProfile({ name: "Veres" }),
  nameChangesLeft: left,
  nextNameChangeAt: new Date(Date.now() + 22 * 60_000).toISOString(),
});

const meta = {
  title: "Profile/Name field",
  component: ProfileNameField,
  args: { mine: mine(3), draft: { name: "Veres", about: "", accounts: [] }, onName: () => {} },
  decorators: [(Story) => <div style={{ width: "var(--card-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileNameField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What any name may be. */
export const Fine: Story = {};
/** Too short. */
export const TooShort: Story = { args: { draft: { name: "V", about: "", accounts: [] } } };
/** Past the third change in 30 minutes. */
export const Limit: Story = { args: { mine: mine(0), draft: { name: "Veres the 4th", about: "", accounts: [] } } };
