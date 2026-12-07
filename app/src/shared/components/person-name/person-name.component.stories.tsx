import type { Meta, StoryObj } from "@storybook/react-vite";
import { PersonName } from "./person-name.component";

const meta = {
  title: "Shared/Person name",
  component: PersonName,
  args: { name: "Pizza com Fruki" },
} satisfies Meta<typeof PersonName>;
export default meta;

type Story = StoryObj<typeof meta>;

/** A name that fits: whole, no tooltip. */
export const Fits: Story = {};

/** The longest a name can be: cut at about 20 characters, whole in the tooltip. */
export const Cut: Story = { args: { name: "Maria Eduarda Albuquerque Santos" } };
