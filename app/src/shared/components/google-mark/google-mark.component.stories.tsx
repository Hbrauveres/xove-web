import type { Meta, StoryObj } from "@storybook/react-vite";
import { GoogleMark } from "./google-mark.component";

const meta = {
  title: "Shared/Google mark",
  component: GoogleMark,
  args: { size: 18 },
} satisfies Meta<typeof GoogleMark>;

export default meta;

/** Google's "G", as their sign-in button shows it. */
export const Mark: StoryObj<typeof meta> = {};
/** For Google alone, beside an email. */
export const Named: StoryObj<typeof meta> = { args: { size: 14, label: "Google" } };
