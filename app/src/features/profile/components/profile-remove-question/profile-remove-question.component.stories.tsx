import type { Meta, StoryObj } from "@storybook/react-vite";
import { ACCOUNT_REMOVE_NOTE } from "../../constants/profile-words.constants";
import { EDITOR_WORDS } from "../../constants/image-editor.constants";
import { ProfileRemoveQuestion } from "./profile-remove-question.component";

const meta = {
  title: "Profile/Remove question",
  component: ProfileRemoveQuestion,
  args: { question: "Remove Steam?", note: ACCOUNT_REMOVE_NOTE, onConfirm: () => {}, onCancel: () => {} },
} satisfies Meta<typeof ProfileRemoveQuestion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Before an account goes from my profile. */
export const Account: Story = {};

/** Before my picture goes, in front of its editor: nothing more to say. */
export const Image: Story = { args: { question: EDITOR_WORDS.picture.question, note: undefined } };
