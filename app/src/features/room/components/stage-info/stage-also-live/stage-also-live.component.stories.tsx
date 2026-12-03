import type { Meta, StoryObj } from "@storybook/react-vite";
import { aMe, aSharer } from "@testing/factories/sharer.factory";
import { StageAlsoLive } from "./stage-also-live.component";

const heard = { volume: 1, muted: false };

const meta = {
  title: "Room/Stage also live",
  component: StageAlsoLive,
  args: {
    onProfile: () => undefined,
    others: [aSharer({ id: "P0000003", name: "Ana" }), aSharer({ id: "P0000009", name: "Diego", kinds: ["camera"] })],
    liveCount: 3,
    places: 6,
    free: 3,
    onPick: () => undefined,
    hearOf: () => ({ sound: heard, voice: heard }),
    onHear: () => undefined,
  },
} satisfies Meta<typeof StageAlsoLive>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two other streams, then the places: three of six live. */
export const TwoOthers: Story = {};
/** A room set to four places. */
export const FourPlaces: Story = { args: { places: 4, free: 1 } };
/** I'm live and watch someone else, my voice being sent: my own preview's ring lit. */
export const MineTalking: Story = {
  args: {
    others: [aMe(), aSharer({ id: "P0000003", name: "Ana" })],
    meTalking: true,
  },
};
