import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomePreview } from "./home-preview.component";

const meta = {
  title: "Home/Room preview",
  component: HomePreview,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomePreview>;

export default meta;

/** The room under the landing page's headline. */
export const Preview: StoryObj<typeof meta> = {};
