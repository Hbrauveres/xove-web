import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { ScrollThumb } from "./scroll-thumb.component";

/** A rounded box taller inside than out, a picture running to its edge under the bar, then rows to press. */
function LongBox() {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  return (
    <div
      style={{
        position: "relative",
        width: "30rem",
        height: "20rem",
        overflow: "hidden",
        borderRadius: "var(--radius-4)",
        background: "var(--screen-layer-ground)",
      }}
    >
      <div ref={scroller} style={{ position: "absolute", inset: 0, overflow: "auto", scrollbarWidth: "none" }}>
        <div ref={content}>
          <div style={{ height: "10rem", background: "linear-gradient(180deg, #3b2a55, #8f5a52)" }} />
          {Array.from({ length: 30 }, (_, i) => (
            <button
              key={i}
              type="button"
              style={{
                display: "block",
                width: "100%",
                padding: "var(--space-2) var(--space-4)",
                textAlign: "start",
                color: "var(--text)",
                background: "transparent",
                border: 0,
              }}
            >
              Line {i + 1}
            </button>
          ))}
        </div>
      </div>
      <ScrollThumb scroller={scroller} content={content} />
    </div>
  );
}

const meta = {
  title: "Shared/Scroll thumb",
  component: LongBox,
} satisfies Meta<typeof LongBox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Over a rounded box: the picture runs to the edge, the bar floats over it, clear of the corners. */
export const OverABox: Story = {};
