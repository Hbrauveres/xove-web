import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { PersonName } from "@shared/components/person-name";
import { Tooltip } from "./tooltip.component";

const meta = {
  title: "Shared/Tooltip",
  component: Tooltip,
  args: {
    text: "Turn on your camera",
    children: (
      <IconButton variant="round" size="m" aria-label="Camera">
        <Icon name="camera-off" size={20} />
      </IconButton>
    ),
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: only its control shows, and the tip describes it for screen readers. */
export const AtRest: Story = {};
/** With the keyboard's focus: the tip shows above its control. */
export const Focused: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
/**
 * Saying a cut name whole: only when the name is cut, sitting on it like a speech balloon, its arrow
 * pointing at it; it pops out of its arrow.
 */
export const CutName: Story = {
  args: {
    text: "Maria Eduarda Albuquerque Santos",
    cutOnly: true,
    children: (
      <button
        type="button"
        style={{ marginTop: "var(--space-12)", background: "none", border: "none", color: "var(--text)" }}
      >
        <PersonName name="Maria Eduarda Albuquerque Santos" tip={false} />
      </button>
    ),
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
