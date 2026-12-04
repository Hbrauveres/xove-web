import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchField } from "./search-field.component";

const meta = {
  title: "Shared/Search field",
  component: SearchField,
  args: { value: "", onChange: () => {}, placeholder: "Find someone by name or code", variant: "header" },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The header's, empty. */
export const Header: Story = {};
/** The header's, with a name typed. */
export const Typed: Story = { args: { value: "mar" } };
/** In a panel: the watchers list, the people panel. */
export const Panel: Story = {
  args: { variant: "panel", placeholder: "Find a name" },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--dropdown-width)" }}>
        <Story />
      </div>
    ),
  ],
};
