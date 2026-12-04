import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@shared/components/button";
import { Modal } from "./modal.component";

const meta = {
  title: "Shared/Modal",
  component: Modal,
  args: {
    title: "Add an account",
    onCancel: () => {},
    children: <p>What goes in it.</p>,
    actions: (
      <>
        <Button variant="ghost">Cancel</Button>
        <Button>Add</Button>
      </>
    ),
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A small form's window. */
export const Form: Story = {};
/** A short question. */
export const Question: Story = { args: { size: "sm", title: "It's your turn" } };

/** A whole screen over the room: the bar floating at its top, the back arrow, Esc. */
export const Layer: Story = {
  args: {
    size: "layer",
    title: "Marina",
    children: <p style={{ padding: "var(--space-18) var(--space-10)" }}>Her profile</p>,
  },
};
