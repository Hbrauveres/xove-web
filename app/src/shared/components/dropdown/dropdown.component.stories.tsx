import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { PanelSection } from "@shared/components/panel-section";
import { Dropdown } from "./dropdown.component";

function Open({ align = "center", grow = "down" }: { align?: "center" | "middle" | "end"; grow?: "down" | "corner" }) {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <div ref={anchor} style={{ position: "relative", height: "var(--strip-item)" }}>
      <Dropdown open label="Activity" anchor={anchor} align={align} grow={grow} onClose={() => undefined}>
        <PanelSection>
          <span style={{ color: "var(--text)" }}>Marina is here</span>
        </PanelSection>
      </Dropdown>
    </div>
  );
}

const meta = { title: "Shared/Dropdown", component: Open } satisfies Meta<typeof Open>;

export default meta;

/** Open: it unrolls from its button. */
export const Unrolled: StoryObj<typeof meta> = {};

/** Centred under its button at its own width, moved in only as far as the window needs. */
export const KeptInside: StoryObj<typeof meta> = { args: { align: "middle" } };

/** Grown from its button's top-right corner, its content after (the bell's list). */
export const FromTheCorner: StoryObj<typeof meta> = { args: { align: "end", grow: "corner" } };
