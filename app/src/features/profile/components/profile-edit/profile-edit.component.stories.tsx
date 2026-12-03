import type { Meta, StoryObj } from "@storybook/react-vite";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileEdit } from "./profile-edit.component";

const accounts = [
  { network: "TWITCH" as const, handle: "veres_live", url: "https://twitch.tv/veres_live" },
  { network: "GITHUB" as const, handle: "Hbrauveres", url: "https://github.com/Hbrauveres" },
  { network: "DISCORD" as const, handle: "veres", url: null },
];

const meta = {
  title: "Profile/Edit",
  component: ProfileEdit,
  args: {
    mine: { profile: aProfile({ name: "Veres" }), nameChangesLeft: 3, nextNameChangeAt: null },
    draft: { name: "Veres", about: "Building Xovê.", accounts },
    onDraft: () => {},
    saving: false,
    error: null,
    onCancel: () => {},
    onSave: () => {},
    onUpload: async () => {},
    onRemoveImage: async () => {},
  },
  decorators: [(Story) => <div style={{ maxWidth: "var(--admin-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileEdit>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each piece its control, in place. */
export const Editing: Story = {};
/** The API refused the save. */
export const Refused: Story = { args: { error: "Couldn't save. Try again." } };
