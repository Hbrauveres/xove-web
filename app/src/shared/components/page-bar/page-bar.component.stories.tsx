import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PageBar } from "./page-bar.component";

const meta = {
  title: "Shared/Page bar",
  component: PageBar,
  args: { section: "admin" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ width: "var(--admin-width)", padding: "0 var(--space-6)" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof PageBar>;

export default meta;

/** The mark, "admin", and the way back. */
export const Admin: StoryObj<typeof meta> = {};
/** The profile pages' bar. */
export const Profile: StoryObj<typeof meta> = { args: { section: "profile" } };
