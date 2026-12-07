import type { Meta, StoryObj } from "@storybook/react-vite";
import { aSkyImage, answerRecent, skyPhoto } from "@testing/factories/sky-photo.factory";
import { useImageEditor } from "../../hooks/use-image-editor.hook";
import { ProfileBannerImage } from "./profile-banner-image.component";

/** The tab over the banner's own image editor, as the banner editor gives it. */
function WithEditor() {
  const editor = useImageEditor("banner");
  return <ProfileBannerImage editor={editor} onAdd={() => {}} />;
}

const wide = (code: string, top: string, bottom: string, inUse = false) =>
  aSkyImage(code, skyPhoto(top, bottom, 2400, 1000), {
    width: 2400,
    height: 1000,
    crop: { x: 300, y: 200, w: 1800, h: 600 },
    inUse,
  });

const meta: Meta<typeof WithEditor> = {
  title: "Profile/Banner image",
  component: WithEditor,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "var(--seat-offer-width)", padding: "var(--space-4)", background: "var(--surface)" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof WithEditor>;

/** No image yet, and none before: the zoom waits. */
export const NoPicture: Story = { beforeEach: answerRecent([]) };
/** The banner in use: its preview with the kept window to drag, the zoom, and Recent. */
export const WithPicture: Story = {
  beforeEach: answerRecent([wide("A", "#2d2766", "#f39a5b", true), wide("B", "#0e3b4a", "#7fd1c7")]),
};
