import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderPersonRow } from "./header-person-row.component";

const meta = {
  title: "Room/Header person row",
  component: HeaderPersonRow,
  args: {
    person: { id: "P0000003", name: "Ana", hue: 300, online: true },
    mine: false,
    onAir: true,
    talking: false,
    note: { words: "Sharing their screen", name: null },
    kinds: ["screen"],
    onProfile: () => {},
  },
  decorators: [
    (Story) => (
      <ul style={{ width: "var(--dropdown-width)", listStyle: "none", padding: 0 }}>
        {
          <li>
            <Story />
          </li>
        }
      </ul>
    ),
  ],
} satisfies Meta<typeof HeaderPersonRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone sharing their screen. */
export const Sharing: Story = {};
/** Me, my voice sent. */
export const Mine: Story = {
  args: { mine: true, talking: true, note: { words: "Watching", name: "Bruno" }, kinds: [] },
};
