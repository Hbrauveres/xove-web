import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { aSharer } from "@testing/factories/sharer.factory";
import type { PeopleSession } from "../../../stores/room-session";
import { hearsEveryone } from "@testing/factories/room-hearing.factory";
import { PeopleList } from "./people-list.component";

const NAMES = ["Henrique", "Marina", "Rafa", "Veres", "Lu", "Ana", "Bia", "João", "Caio", "Duda", "Tati", "Gabi"];
const code = (i: number) => `P${String(i).padStart(7, "0")}`;

/** `count` people, Marina and Rafa live (Marina on the stage), 20 seats, `waiting` in the queue. */
function facts(count: number, waiting = 0): PeopleSession {
  const people = NAMES.slice(0, count).map((name, i) => ({ id: code(i + 1), name, hue: 37 * i, online: true }));
  const live = (i: number, ago: number) =>
    aSharer({ id: people[i]!.id, name: people[i]!.name, since: Date.now() - ago });
  return {
    people,
    meId: code(1),
    sharers: [live(1, 4_363_000), live(2, 1_445_000)],
    stageId: code(2),
    watchingOf: Object.fromEntries(
      people.slice(3).map((p, i) => [p.id, { sharerId: code(i % 3 ? 2 : 3), kind: "screen" as const }]),
    ),
    arrivedAt: Object.fromEntries(people.map((p, i) => [p.id, i])),
    seats: { total: 20, taken: count, waiting },
    meTalking: false,
    hearOf: hearsEveryone,
  };
}

const meta = {
  title: "Room/People list",
  component: PeopleList,
  args: { facts: facts(7), folding: false, onCardShown: () => {} },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <div
          style={{
            height: "36rem",
            width: "var(--drawer-width, 20rem)",
            padding: "var(--space-4)",
            background: "var(--surface)",
          }}
        >
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof PeopleList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Seven: Story = {};
/** Past 8: Find a name shows, and the list scrolls between the seats and the waiting line. */
export const Twelve: Story = { args: { facts: facts(12) } };
export const FullWithWaiting: Story = {
  args: { facts: { ...facts(12, 2), seats: { total: 12, taken: 12, waiting: 2 } } },
};
