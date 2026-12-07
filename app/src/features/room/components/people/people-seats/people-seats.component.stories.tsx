import type { Meta, StoryObj } from "@storybook/react-vite";
import { PeopleSeats } from "./people-seats.component";

const meta = {
  title: "Room/People seats",
  component: PeopleSeats,
  args: { seats: { total: 20, taken: 7, waiting: 0 } },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--settings-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PeopleSeats>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Some: Story = {};
export const Full: Story = { args: { seats: { total: 20, taken: 20, waiting: 2 } } };
/** A bigger room only changes the numbers. */
export const Big: Story = { args: { seats: { total: 100, taken: 58, waiting: 0 } } };
