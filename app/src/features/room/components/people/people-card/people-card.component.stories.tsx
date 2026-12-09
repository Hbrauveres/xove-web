import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PeopleCard } from "./people-card.component";

const meta = {
  title: "Room/People card",
  component: PeopleCard,
  args: { code: "K7Q4M2XP", mine: false, onFold: () => {} },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <div style={{ width: "var(--settings-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof PeopleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Asking the API: Storybook has none, so it says it couldn't load (its row waits for the profile in the app). */
export const Unreachable: Story = {};
