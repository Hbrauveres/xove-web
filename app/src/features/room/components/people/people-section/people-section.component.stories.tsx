import type { Meta, StoryObj } from "@storybook/react-vite";
import { PeopleSection } from "./people-section.component";
import type { SectionRow } from "./types/people-section.types";

/** A folded row in the story: someone watching nobody. */
const row = (id: string, name: string, hue: number): SectionRow => ({
  id,
  person: { id, name, hue, online: true },
  mine: false,
  live: false,
  line: "Hanging around",
  open: false,
  onToggle: () => {},
  onFolded: () => {},
});

const meta = {
  title: "Room/People section",
  component: PeopleSection,
  args: { label: "Watching", rows: [row("P0000011", "Veres", 260), row("P0000012", "Lu", 20)] },
  decorators: [(Story) => <div style={{ width: "var(--drawer-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof PeopleSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two people watching. */
export const Watching: Story = {};
