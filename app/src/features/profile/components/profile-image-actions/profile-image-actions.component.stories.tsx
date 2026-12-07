import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProfileImageActions } from "./profile-image-actions.component";

const meta = {
  title: "Profile/Image actions",
  component: ProfileImageActions,
  args: {
    kind: "picture",
    onChange: fn(),
    onRemove: fn() as (() => void) | undefined,
    onCancel: fn(),
    onSave: fn(),
    canSave: false,
    busy: false,
  },
  decorators: [(Story) => <div style={{ width: "var(--seat-offer-width)" }}>{Story()}</div>],
} satisfies Meta<typeof ProfileImageActions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opened on my picture: nothing changed, Save greyed. */
export const Unchanged: Story = {};
/** Moved or zoomed: Save ready. */
export const Changed: Story = { args: { canSave: true } };
/** Nothing to remove: no trash. */
export const Empty: Story = { args: { onRemove: undefined } };
/** Saving. */
export const Saving: Story = { args: { canSave: true, busy: true } };
