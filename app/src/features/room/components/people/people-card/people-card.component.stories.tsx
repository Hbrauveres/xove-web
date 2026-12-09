import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { PeopleCard } from "./people-card.component";

const meta = {
  title: "Room/People card",
  component: PeopleCard,
  args: {
    code: "K7Q4M2XP",
    entry: { status: "ready", profile: aProfile({ code: "K7Q4M2XP", name: "Marina", about: "Friday games." }) },
    mine: false,
    onFold: () => {},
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
} satisfies Meta<typeof PeopleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone's profile, as their row hands it over once it's whole. */
export const Ready: Story = {};

/** Their profile couldn't be loaded: the card says so. */
export const Unreachable: Story = { args: { entry: { status: "failed", message: "Couldn't load the profile." } } };
