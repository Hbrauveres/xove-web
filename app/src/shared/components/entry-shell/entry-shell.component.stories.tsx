import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { EntryShell } from "./entry-shell.component";

const meta = {
  title: "Shared/Entry shell",
  component: EntryShell,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: { layout: "fullscreen" },
  args: {
    layout: "card",
    links: [{ label: "What is Xovê?" }],
    children: null,
  },
} satisfies Meta<typeof EntryShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A card's page: the dots, the header, the footer. */
export const Card: Story = {};
/** The landing page's frame: its links and Join now. */
export const Landing: Story = {
  args: {
    layout: "landing",
    links: [{ label: "How it works" }, { label: "Sign in", to: "/sign-in", strong: true }],
    join: { label: "Join now", to: "/create-account" },
  },
};
