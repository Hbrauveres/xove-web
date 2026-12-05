import type { Meta, StoryObj } from "@storybook/react-vite";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileNamePiece } from "./profile-name-piece.component";

const edit = {
  open: null,
  text: "Marina",
  setText: () => {},
  saving: false,
  error: null,
  canSave: true,
  edit: () => {},
  cancel: () => {},
  save: async () => {},
};

const meta = {
  title: "Profile/Name piece",
  component: ProfileNamePiece,
  args: {
    mine: { profile: aProfile({ name: "Marina" }), nameChangesLeft: 2, nextNameChangeAt: null },
    shown: <h1>Marina</h1>,
    edit,
  },
} satisfies Meta<typeof ProfileNamePiece>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: point at it for its pencil. */
export const AtRest: Story = {};
/** Open: the ✓ and × at the field's end. */
export const Open: Story = { args: { edit: { ...edit, open: "name" } } };
