import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { ColourPicker } from "./colour-picker.component";

function Opened({ colour }: { colour: string }) {
  const anchor = useRef<HTMLButtonElement>(null);
  return (
    <div style={{ padding: "var(--space-4)", background: "var(--surface)" }}>
      <button ref={anchor} type="button" aria-label="Colour 1" style={{ background: colour }} />
      <ColourPicker
        open
        anchor={anchor}
        colour={colour}
        label="Colour 1"
        onChange={() => undefined}
        onClose={() => undefined}
      />
    </div>
  );
}

const meta = { title: "Shared/Colour picker", component: Opened } satisfies Meta<typeof Opened>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Open on a colour of its own. */
export const Open: Story = { args: { colour: "#4a8f9e" } };
/** Open on one of the ready colours, marked. */
export const ReadyColour: Story = { args: { colour: "#7b3fd6" } };
