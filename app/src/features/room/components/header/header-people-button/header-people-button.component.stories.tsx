import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { HeaderPeopleButton } from "./header-people-button.component";

const meta = {
  title: "Room/Header people button",
  component: HeaderPeopleButton,
  args: { count: 3, open: false, onToggle: () => {}, buttonRef: createRef() },
} satisfies Meta<typeof HeaderPeopleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Folded: Story = {};
/** Lit while the drawer is open. */
export const Open: Story = { args: { open: true } };
