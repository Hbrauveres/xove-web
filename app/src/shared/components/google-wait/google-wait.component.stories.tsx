import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GoogleWait } from "./google-wait.component";

const meta = {
  title: "Shared/Google wait",
  component: GoogleWait,
  parameters: { layout: "fullscreen" },
  args: { onShow: fn(), onCancel: fn() },
} satisfies Meta<typeof GoogleWait>;

export default meta;

/** Google's window is open: the page dims under this card. */
export const Waiting: StoryObj<typeof meta> = {};
