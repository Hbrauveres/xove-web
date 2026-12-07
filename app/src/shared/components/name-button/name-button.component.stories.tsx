import type { Meta, StoryObj } from "@storybook/react-vite";
import { NameButton } from "./name-button.component";

const meta = {
  title: "Shared/Name button",
  component: NameButton,
  args: { name: "Marina", label: "Open Marina's profile", onOpen: () => {} },
} satisfies Meta<typeof NameButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Point at it: the subtle underline. */
export const Plain: Story = {};
/** The longest a name can be: capped and cut with "…", whole in the tooltip on a rest or the keyboard's focus. */
export const Cut: Story = {
  args: { name: "Maria Eduarda Albuquerque Santos", label: "Open Maria Eduarda Albuquerque Santos's profile" },
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
