import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { fn } from "storybook/test";
import { EntryCardFoot } from "./entry-card-foot.component";

const meta = {
  title: "Shared/Entry card foot",
  component: EntryCardFoot,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: { question: "New to Xovê?", action: { label: "Create an account", to: "/create-account" } },
} satisfies Meta<typeof EntryCardFoot>;

export default meta;
type Story = StoryObj<typeof meta>;

/** To another page. */
export const ToAPage: Story = {};
/** A button, centred. */
export const Centred: Story = {
  args: { question: "Not you?", action: { label: "Use another account", onClick: fn() }, centred: true },
};
