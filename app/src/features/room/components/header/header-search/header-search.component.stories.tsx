import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { HeaderSearch } from "./header-search.component";

const meta = {
  title: "Room/Header search",
  component: HeaderSearch,
  args: { meId: "K7Q4M2XP" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ display: "flex", justifyContent: "center", width: "var(--card-width)" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof HeaderSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The field, always open in the header's middle, before anything is typed. */
export const Empty: Story = {};
