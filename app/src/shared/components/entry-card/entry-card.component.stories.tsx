import type { Meta, StoryObj } from "@storybook/react-vite";
import { EntryCard } from "./entry-card.component";

const meta = {
  title: "Shared/Entry card",
  component: EntryCard,
  args: { label: "Sign in", children: <p>Welcome back.</p> },
} satisfies Meta<typeof EntryCard>;

export default meta;

/** The frosted card the pages before the room use. */
export const Card: StoryObj<typeof meta> = {};
