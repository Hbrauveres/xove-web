import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { RoomProfilePopup } from "./room-profile-popup.component";

const anchor = () => document.body;

const meta = {
  title: "Room/Room profile popup",
  component: RoomProfilePopup,
  args: { opened: { code: "K7Q4M2XP", anchor: anchor(), side: "below" }, meId: "Q3RA7HXN", onClose: () => {} },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof RoomProfilePopup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Asking the API: Storybook has none, so it stays here, or says it couldn't load. */
export const Loading: Story = {};
