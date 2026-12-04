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
