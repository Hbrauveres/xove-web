import type { Meta, StoryObj } from "@storybook/react-vite";
import { IsThisYouPerson } from "./is-this-you-person.component";

const meta = {
  title: "Is this you?/Person",
  component: IsThisYouPerson,
  args: { name: "Henrique Brauveres", code: "P0000999", picture: null },
} satisfies Meta<typeof IsThisYouPerson>;

export default meta;

/** No picture: the initials. */
export const Initials: StoryObj<typeof meta> = {};
