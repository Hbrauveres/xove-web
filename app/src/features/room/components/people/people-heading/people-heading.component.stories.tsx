import type { Meta, StoryObj } from "@storybook/react-vite";
import { PeopleHeading } from "./people-heading.component";

const meta = {
  title: "Room/People heading",
  component: PeopleHeading,
  args: { children: "On screen", count: 2 },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--settings-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PeopleHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithCount: Story = {};
export const Alone: Story = { args: { children: "Seats", count: undefined } };
