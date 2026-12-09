import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderActivityFace } from "./header-activity-face.component";

const meta = {
  title: "Room/Header activity face",
  component: HeaderActivityFace,
  args: { face: { name: "Ana", hue: 200, photo: null }, icon: "stream-screen" },
  decorators: [
    (Story) => (
      <div style={{ background: "var(--surface)", padding: "var(--space-4)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HeaderActivityFace>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Who did it, with the event on a badge on the face's corner. */
export const WithBadge: Story = {};
/** No one did it: the event's icon alone. */
export const IconAlone: Story = { args: { face: null, icon: "reconnected" } };
