import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button";
import { SoftCard } from "./soft-card.component";

const meta = {
  title: "Shared/Soft card",
  component: SoftCard,
  args: { title: "Find me on", children: <p>Where to reach them outside Xovê.</p> },
  decorators: [
    (Story) => (
      <div style={{ width: "var(--profile-side-column)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SoftCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
/** With a plain count beside the title and its act at the end. */
export const WithCountAndAct: Story = {
  args: { title: "Comments", aside: <span>3</span>, action: <Button variant="quiet">Leave a comment</Button> },
};
