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

/** A window with a cover edge to edge at its top: the banner editor's. */
export const WithCover: Story = {
  args: {
    title: "Your banner",
    cover: <div style={{ aspectRatio: 3, background: "var(--accent)" }} />,
  },
};

/** Its heading on its cover's bottom-left, over a fade into the card: an image's editor. */
export const TitleOnCover: Story = {
  args: {
    size: "sm",
    title: "Your picture",
    titleOnCover: true,
    cover: <div style={{ aspectRatio: 1.76, background: "var(--accent)" }} />,
  },
};

/** Its heading centred under a cover that centres a person's picture: the invite to set up a profile. */
export const Centred: Story = {
  args: {
    size: "sm",
    title: "Set up your profile",
    centred: true,
    cover: <div style={{ aspectRatio: 3.5, background: "var(--accent)" }} />,
  },
};

/** A whole screen over the room: the bar at its top, the back arrow and the screen's title. */
export const Layer: Story = {
  args: {
    size: "layer",
    title: "Marina",
    children: <p style={{ padding: "var(--space-18) var(--space-10)" }}>Her profile</p>,
  },
};
