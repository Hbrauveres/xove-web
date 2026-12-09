import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileBanner } from "@shared/components/profile-banner";
import { ProfileSetUpCard } from "./profile-set-up-card.component";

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
  title: "Profile/Set up card",
  component: ProfileSetUpCard,
  args: {
    profile,
    banner: <ProfileBanner size="fill" banner={null} code="P0000999" hue={270} />,
    name: "Henrique Brauveres",
    wrong: null,
    going: false,
    onName: () => {},
    onGo: () => {},
    onOpen: () => {},
  },
} satisfies Meta<typeof ProfileSetUpCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As Google left it: the initial, the banner drawn from the code. */
export const New: Story = {};
/** A name that breaks the profile's rules: said under it, Continue greyed. */
export const WrongName: Story = { args: { name: "H", wrong: "A name needs 2 to 32 characters." } };
