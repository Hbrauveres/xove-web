import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { HomePage } from "./home.page";

const meta = {
  title: "Home/Page",
  component: HomePage,
  parameters: { layout: "fullscreen", address: "/" },
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={[parameters.address as string]}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof HomePage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Signed out: Invite only, the neon LIVE, Join now and the room under them. */
export const SignedOut: Story = {};
