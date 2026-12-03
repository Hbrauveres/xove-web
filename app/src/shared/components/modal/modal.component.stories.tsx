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
