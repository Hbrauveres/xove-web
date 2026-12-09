import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { ProfileCommentsActs } from "./profile-comments-acts.component";

const meta = {
  title: "Profile/Comments acts",
  component: ProfileCommentsActs,
  args: { canTurn: true, on: true, writing: false, onTurn: () => {}, onWrite: () => {} },
} satisfies Meta<typeof ProfileCommentsActs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On my own: Leave a comment, then the "…" with the section's options. */
export const Mine: Story = {};

/** On someone's: Leave a comment only. */
export const Theirs: Story = { args: { canTurn: false } };

/** In a card too tight for its words (a side column's width): Leave a comment's bubble alone, beside the "…". */
export const Tight: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "var(--profile-side-column)", containerType: "inline-size" }}>
        <Story />
      </div>
    ),
  ],
};

/** The "…" open: the menu with its one switch, Comments, on. */
const openOptions: Story["play"] = async ({ canvasElement }) => {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Comment options" }));
};

export const MenuOpen: Story = { play: openOptions };

/** The menu while they're off: the switch off, its bubble crossed. */
export const MenuOpenOff: Story = {
  args: { on: false },
  play: openOptions,
};
