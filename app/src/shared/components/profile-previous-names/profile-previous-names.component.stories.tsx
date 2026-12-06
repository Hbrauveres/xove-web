import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { ProfilePreviousNames } from "./profile-previous-names.component";

const meta = {
  title: "Shared/Profile previous names",
  component: ProfilePreviousNames,
  args: { previousNames: ["Rafinha", "rafa_gg"], hiddenNames: [] },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: "var(--space-18)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfilePreviousNames>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone else's. */
export const Theirs: Story = {};
/** My own: each with its ×, and "Remove all". */
export const Mine: Story = { args: { onRemove: () => {}, onRemoveAll: () => {} } };
/** My own, after "Remove all": it says what it does, with Remove all and Cancel. */
export const MineAsking: Story = {
  args: { onRemove: () => {}, onRemoveAll: () => {} },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Remove all" }));
  },
};
/** An admin's view: a name its owner hid, marked. */
export const ForAnAdmin: Story = { args: { hiddenNames: ["Ana"] } };
