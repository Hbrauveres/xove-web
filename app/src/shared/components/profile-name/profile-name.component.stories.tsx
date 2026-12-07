import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileName } from "./profile-name.component";

const meta = {
  title: "Shared/Profile name",
  component: ProfileName,
  args: { name: "Rafa", previousNames: ["Rafinha", "rafa_gg"], place: "popup" },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--dropdown-width)", paddingBottom: "var(--space-18)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileName>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone who renamed: the arrow after the name. */
export const WithPreviousNames: Story = {};
/** Someone who never did: no arrow. */
export const Never: Story = { args: { name: "Marina", previousNames: [] } };
/** My own, on my page: each name with its ×, and "Remove all". */
export const Mine: Story = { args: { name: "Veres", place: "page", onRemove: () => {}, onRemoveAll: () => {} } };
/** A long name in a popup: capped and cut with "…", the arrow right after it, whole in the tooltip. */
export const LongInPopup: Story = { args: { name: "Maria Eduarda Albuquerque Santos" } };
/** A long name on its page: the one place it shows in full, wrapping between its words when it must. */
export const LongOnPage: Story = { args: { name: "Maria Eduarda Albuquerque Santos", place: "page" } };
