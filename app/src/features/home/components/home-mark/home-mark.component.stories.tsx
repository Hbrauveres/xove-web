import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomeMark } from "./home-mark.component";

const meta = {
  title: "Home/Lit mark",
  component: HomeMark,
} satisfies Meta<typeof HomeMark>;

export default meta;

/** Beside "only on", at the headline's size. */
export const Lit: StoryObj<typeof meta> = {
  decorators: [
    (Story) => (
      <span style={{ fontSize: 84 }}>
        <Story />
      </span>
    ),
  ],
};
