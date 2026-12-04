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
