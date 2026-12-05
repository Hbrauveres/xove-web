import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileAboutPiece } from "./profile-about-piece.component";

const edit = {
  open: null,
  text: "Friday games, always.",
  setText: () => {},
  saving: false,
  error: null,
  canSave: true,
  edit: () => {},
  cancel: () => {},
  save: async () => {},
};

const meta = {
  title: "Profile/About piece",
  component: ProfileAboutPiece,
  args: { shown: <p>Friday games, always.</p>, edit },
} satisfies Meta<typeof ProfileAboutPiece>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: point at it for its pencil. */
export const AtRest: Story = {};
/** Open: the ✓ and × under its box. */
export const Open: Story = { args: { edit: { ...edit, open: "about" } } };
/** None yet: a box to fill. */
export const Empty: Story = { args: { shown: null } };
