import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { ProfileRemoveAll } from "./profile-remove-all.component";

const meta = {
  title: "Shared/Profile remove all",
  component: ProfileRemoveAll,
  args: { onRemoveAll: () => {} },
  decorators: [(Story) => <div style={{ width: "var(--previous-names-width)" }}>{Story()}</div>],
} satisfies Meta<typeof ProfileRemoveAll>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: the row. */
export const AtRest: Story = {};
/** Asking: what it does, with Remove all and Cancel side by side. */
export const Asking: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Remove all" }));
  },
};
