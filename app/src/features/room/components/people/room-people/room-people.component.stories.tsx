import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { type RoomSession, RoomSessionContext } from "../../../stores/room-session";
import { hearsEveryone } from "@testing/factories/room-hearing.factory";
import { RoomPeople } from "./room-people.component";

const people = ["Henrique", "Marina", "Rafa"].map((name, i) => ({
  id: `P000000${i + 1}`,
  name,
  hue: 90 * i,
  online: true,
}));

/** Only the part the drawer reads: three here, nobody live. */
const session = {
  people: {
    people,
    meId: "P0000001",
    sharers: [],
    stageId: null,
    watchingOf: {},
    arrivedAt: {},
    seats: { total: 20, taken: 3, waiting: 0 },
    meTalking: false,
    hearOf: hearsEveryone,
  },
} as unknown as RoomSession;

const meta = {
  title: "Room/Room people",
  component: RoomPeople,
  args: { open: true, step: "open", onFold: () => {}, onCardShown: () => {} },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <RoomSessionContext.Provider value={session}>
          <div style={{ height: "30rem" }}>
            <Story />
          </div>
        </RoomSessionContext.Provider>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof RoomPeople>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
