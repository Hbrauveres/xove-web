import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PROFILE_INVITE_KEY } from "@services/preferences-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { RoomProfileInvite } from "./room-profile-invite.component";

/** My profile, as the room has it: from before profiles, nothing of my own. */
const mine = (name: string) => () => {
  localStorage.removeItem(PROFILE_INVITE_KEY);
  profileCacheStore.put({
    code: "K7Q4M2XP",
    name,
    previousNames: [],
    about: null,
    accounts: [],
    picture: null,
    banner: null,
    joined: "2024-01-15",
  });
};

const meta = {
  title: "Room/Room profile invite",
  component: RoomProfileInvite,
  args: { code: "K7Q4M2XP" },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/room"]}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof RoomProfileInvite>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A member from before profiles, with nothing of their own yet. */
export const Invited: Story = { loaders: [mine("Henrique")] };

/** A long name stays whole, centred under the picture. */
export const LongName: Story = { loaders: [mine("Henrique Brauveres da Silva")] };
