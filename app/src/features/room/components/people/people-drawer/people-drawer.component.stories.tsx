import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { aSharer } from "@testing/factories/sharer.factory";
import { hearsEveryone } from "@testing/factories/room-hearing.factory";
import { PeopleDrawer } from "./people-drawer.component";

const people = ["Henrique", "Marina", "Rafa", "Veres", "Lu", "Ana"].map((name, i) => ({
  id: `P000000${i + 1}`,
  name,
  hue: 47 * i,
  online: true,
}));

const meta = {
  title: "Room/People drawer",
  component: PeopleDrawer,
  args: {
    open: true,
    step: "open",
    onFold: () => {},
    onCardShown: () => {},
    facts: {
      people,
      meId: "P0000001",
      sharers: [aSharer({ id: "P0000002", name: "Marina", since: Date.now() - 4_363_000 })],
      stageId: "P0000002",
      watchingOf: { P0000001: { sharerId: "P0000002", kind: "screen" } },
      arrivedAt: {},
      seats: { total: 20, taken: 6, waiting: 0 },
      meTalking: false,
      hearOf: hearsEveryone,
    },
  },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <div style={{ height: "36rem" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof PeopleDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
