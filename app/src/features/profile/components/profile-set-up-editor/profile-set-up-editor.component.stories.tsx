import type { Meta, StoryObj } from "@storybook/react-vite";
import { answerRecent } from "@testing/factories/sky-photo.factory";
import { ProfileSetUpEditor } from "./profile-set-up-editor.component";

const profile = {
  code: "P0000999",
  name: "Henrique Brauveres",
  previousNames: [],
  about: null,
  accounts: [],
  picture: null,
  banner: null,
};

const meta = {
  title: "Profile/Set up editor",
  component: ProfileSetUpEditor,
  args: {
    editor: "banner",
    mine: { profile, nameChangesLeft: 3, nextNameChangeAt: null },
    name: "Henrique Brauveres",
    change: async () => ({ profile, nameChangesLeft: 3, nextNameChangeAt: null }),
    onClose: () => {},
    onLook: () => {},
  },
  // No recent images.
  beforeEach: answerRecent([]),
} satisfies Meta<typeof ProfileSetUpEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The banner's editor in the step's card. */
export const Banner: Story = {};
/** The picture's editor in the step's card. */
export const Picture: Story = { args: { editor: "picture" } };
