import type { Meta, StoryObj } from "@storybook/react-vite";
import { Face } from "@shared/components/face";
import { answerRecent } from "@testing/factories/sky-photo.factory";
import { ProfileBannerEditor } from "./profile-banner-editor.component";

const colours = {
  type: "spots" as const,
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 22, y: 30 },
    { colour: "#e0744a", strength: 80, x: 72, y: 45 },
  ],
};

const meta = {
  title: "Profile/Banner editor",
  component: ProfileBannerEditor,
  args: {
    place: "dialog",
    face: <Face name="Marina" hue={270} size={56} />,
    source: { banner: null, colours, shows: "colours", code: "K7Q4M2XP", hue: 270 },
    onSave: async () => {},
    onRemove: async () => {},
    onClose: () => {},
  },
  // No recent banners.
  beforeEach: answerRecent([]),
} satisfies Meta<typeof ProfileBannerEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opened on saved colours. */
export const SavedColours: Story = {};
/** Opened on colours saved as Bars, an older kind: drawn as the same blend, and saved back as spots. */
export const SavedBars: Story = {
  args: {
    place: "dialog",
    face: <Face name="Marina" hue={270} size={56} />,
    source: {
      banner: null,
      colours: {
        type: "bars",
        colours: [
          { colour: "#2fc1c9", strength: 60, x: 15, y: 20 },
          { colour: "#7b3fd6", strength: 70, x: 50, y: 50 },
          { colour: "#c23d78", strength: 80, x: 85, y: 80 },
        ],
      },
      shows: "colours",
      code: "K7Q4M2XP",
      hue: 270,
    },
  },
};
/** Someone who never chose one: the banner generated from their code. */
export const Generated: Story = { args: { source: { banner: null, code: "M3XR8KQA", hue: 30 } } };
/** No image yet, on Image: Save greyed. */
export const NoPicture: Story = { args: { source: { banner: null, code: "M3XR8KQA", hue: 30 } } };
