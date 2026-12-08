import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { LayerBar } from "./layer-bar.component";

/** The bar at the top of a layer's scrolling box, over a banner, with a page long enough to scroll. */
function InALayer({ title, barTitle }: { title: string; barTitle?: string | undefined }) {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div
      style={{
        position: "relative",
        width: "48rem",
        height: "24rem",
        borderRadius: "var(--radius-4)",
        overflow: "hidden",
      }}
    >
      <div
        ref={scroller}
        style={{ position: "absolute", inset: 0, overflow: "auto", background: "var(--screen-layer-ground)" }}
      >
        <LayerBar headingId="where" title={title} barTitle={barTitle} scroller={scroller} onBack={() => {}} />
        <div style={{ height: "12rem", background: "linear-gradient(180deg, #3b2a55, #8f5a52)" }} />
        <h1 style={{ padding: "0 var(--space-6)" }}>{title}</h1>
        <div style={{ height: "60rem" }} />
      </div>
    </div>
  );
}

const meta = {
  title: "Shared/Layer bar",
  component: InALayer,
  args: { title: "Marina", barTitle: "User profile" },
} satisfies Meta<typeof InALayer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A profile: "User profile", the name once it has scrolled under the bar; slim once scrolled. */
export const OverAProfile: Story = {};

/** Admin: its own title, nothing to cross over to. */
export const OverAdmin: Story = { args: { title: "Admin", barTitle: undefined } };
