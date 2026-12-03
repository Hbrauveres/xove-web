import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderSearchResults } from "./header-search-results.component";

const meta = {
  title: "Room/Header search results",
  component: HeaderSearchResults,
  args: {
    id: "results",
    onPick: () => {},
    search: {
      status: "done",
      text: "mar",
      results: [
        { code: "K7Q4M2XP", name: "Marina", picture: null },
        { code: "Q3RA7HXN", name: "Marina", picture: null },
        { code: "8FJD2MWC", name: "Mariana", picture: null },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", width: "var(--search-width)", height: "var(--search-results-height)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HeaderSearchResults>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A name, found three times. */
export const Names: Story = {};
/** A whole code: exactly that person. */
export const Code: Story = {
  args: {
    search: { status: "done", text: "k7q4m2xp", results: [{ code: "K7Q4M2XP", name: "Marina", picture: null }] },
  },
};
/** Part of a code. */
export const PartOfACode: Story = { args: { search: { status: "done", text: "K7Q4", results: [] } } };
/** Past the limit. */
export const Limit: Story = {
  args: { search: { status: "failed", message: "Too many searches. Try again in 40 s." } },
};
