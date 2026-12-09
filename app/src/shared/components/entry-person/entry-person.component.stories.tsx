import type { Meta, StoryObj } from "@storybook/react-vite";
import { EntryPerson } from "./entry-person.component";

const meta = {
  title: "Entry/Person",
  component: EntryPerson,
  args: { name: "Henrique Brauveres", code: "P0000999", picture: null },
} satisfies Meta<typeof EntryPerson>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No photo: the initial, in the person's colour. */
export const Initial: Story = {};
