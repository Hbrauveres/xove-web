import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { HeaderAlone } from "./header-alone.component";

const meta = {
  title: "Room/Header alone",
  component: HeaderAlone,
  args: {
    me: {
      email: "me@example.com",
      name: "Henrique",
      code: "K7Q4M2XP",
      picture: null,
      status: "MEMBER",
      admin: true,
    },
    onSignOut: () => {},
  },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/admin"]}>
        <div style={{ position: "relative", height: "var(--header-height)" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof HeaderAlone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Over a screen opened from a link: no people button, Enter room before the bell. */
export const OnAScreenAlone: Story = {};
