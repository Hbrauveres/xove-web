import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@shared/components/button";
import { ProfileEditorCard } from "./profile-editor-card.component";

const meta = {
  title: "Profile/Editor card",
  component: ProfileEditorCard,
  args: {
    title: "Your picture",
    place: "step",
    top: <div style={{ height: "7.75rem", background: "linear-gradient(90deg, #4b2bb0, #d1245a)" }} />,
    children: <p style={{ margin: 0 }}>The tools</p>,
    actions: <Button variant="primary">Save</Button>,
    onCancel: () => {},
  },
} satisfies Meta<typeof ProfileEditorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In Set up your profile: the card in the step's place. */
export const InTheStep: Story = {};

/** Over the profile: the same card as a window of its own. */
export const OverTheProfile: Story = { args: { place: "dialog" } };
