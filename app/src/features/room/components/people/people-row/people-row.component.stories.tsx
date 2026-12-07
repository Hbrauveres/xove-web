import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PeopleRow } from "./people-row.component";

const meta = {
  title: "Room/People row",
  component: PeopleRow,
  args: {
    person: { id: "K7Q4M2XP", name: "Marina", hue: 10, online: true },
    mine: false,
    live: false,
    line: "Hanging around",
    open: false,
    onToggle: () => {},
    onFolded: () => {},
  },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <div style={{ width: "var(--settings-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof PeopleRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Watching: Story = {};
export const Mine: Story = {
  args: { mine: true, person: { id: "Q3RA7HXN", name: "Henrique", hue: 210, online: true } },
};
export const Live: Story = { args: { live: true, line: "Screen with camera · voice", end: "12:04" } };
