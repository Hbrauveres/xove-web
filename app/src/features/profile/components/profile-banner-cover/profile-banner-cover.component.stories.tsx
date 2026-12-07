import type { Meta, StoryObj } from "@storybook/react-vite";
import { bannerPaint } from "@shared/utils/banner-paint.util";
import { ProfileBannerCover } from "./profile-banner-cover.component";

const colours = [
  { colour: "#7b3fd6", strength: 70, x: 18, y: 70 },
  { colour: "#c23d78", strength: 55, x: 50, y: 50 },
  { colour: "#e0744a", strength: 80, x: 82, y: 30 },
];
function Cover({ count, locked }: { count: number; locked: boolean }) {
  return (
    <div style={{ width: "var(--banner-editor-width, 30rem)" }}>
      <ProfileBannerCover
        paint={bannerPaint({ type: "spots", colours: colours.slice(0, count) })}
        dots={{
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

/** Two colours: two dots, the gradient running from one to the other. */
export const TwoColours: Story = { args: { count: 2, locked: false } };
/** Three colours: each pair blended from dot to dot. */
export const ThreeColours: Story = { args: { count: 3, locked: false } };
/** A place locked: its lock stays out, white. */
export const PlaceLocked: Story = { args: { count: 3, locked: true } };
/** One colour: a plain banner, no dots. */
export const OneColour: Story = { args: { count: 1, locked: false } };
