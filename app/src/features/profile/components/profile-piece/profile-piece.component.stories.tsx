import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfilePiece } from "./profile-piece.component";

const meta = {
  title: "Profile/Piece",
  component: ProfilePiece,
  args: {
    label: "About",
    view: <p>Friday games and too much coffee.</p>,
    field: <textarea aria-label="About you" defaultValue="Friday games and too much coffee." rows={3} />,
    open: false,
    place: "foot",
    canSave: true,
    onOpen: () => {},
    onSave: () => {},
    onCancel: () => {},
  },
} satisfies Meta<typeof ProfilePiece>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: as anyone sees it; the pencil shows when pointed at. */
export const AtRest: Story = {};

/** Open, a box of text: the ✓ and × under it, beside its count. */
export const OpenFoot: Story = { args: { open: true, aside: <span>33 / 160</span> } };

/** Open, one line: the ✓ and × at its end. */
export const OpenEnd: Story = {
  args: { label: "your name", open: true, place: "end", field: <input aria-label="Name" defaultValue="Marina" /> },
};

/** A save refused: said under the field. */
export const Refused: Story = { args: { open: true, error: "Couldn't save. Try again." } };
