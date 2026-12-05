import type { Meta, StoryObj } from "@storybook/react-vite";
import type { BannerType } from "@services/xove-api-service";
import { ProfileBannerCover } from "./profile-banner-cover.component";

const colours = [
  { colour: "#7b3fd6", strength: 70, x: 18, y: 70 },
  { colour: "#c23d78", strength: 55, x: 50, y: 50 },
  { colour: "#e0744a", strength: 80, x: 82, y: 30 },
];
const lights =
  "radial-gradient(ellipse 70% 120% at 18% 70%, rgba(123,63,214,.9), transparent), radial-gradient(ellipse 70% 120% at 82% 30%, rgba(224,116,74,.9), transparent), #2a1d3a";

function Cover({ type, count, locked }: { type: BannerType; count: number; locked: boolean }) {
  return (
    <div style={{ width: "var(--banner-editor-width, 30rem)" }}>
      <ProfileBannerCover
        paint={lights}
        dots={{
          type,
          count,
          colours,
          locks: [0, 1, 2].map((i) => ({ colour: false, strength: false, place: locked && i === 0 })),
        }}
        onMove={() => undefined}
        onLockPlace={() => undefined}
      />
    </div>
  );
}

const meta = { title: "Profile/Banner cover", component: Cover } satisfies Meta<typeof Cover>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Spotlights: two dots, where their lights are. */
export const Spotlights: Story = { args: { type: "spots", count: 2, locked: false } };
/** Bars of three: the ends mirrored, the middle on the line. */
export const Bars: Story = { args: { type: "bars", count: 3, locked: false } };
/** A place locked: its lock stays out, white. */
export const PlaceLocked: Story = { args: { type: "spots", count: 3, locked: true } };
/** One colour: a plain banner, no dots. */
export const OneColour: Story = { args: { type: "spots", count: 1, locked: false } };
