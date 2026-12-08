import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayerScroll } from "./layer-scroll.component";

/** A layer's box, rounded, with a profile long enough to scroll. */
function InALayer() {
  return (
    <div
      style={{
        position: "relative",
        width: "48rem",
        height: "28rem",
        overflow: "hidden",
        borderRadius: "var(--radius-4)",
        background: "var(--screen-layer-ground)",
      }}
    >
      <LayerScroll headingId="where" title="Marina" barTitle="User profile" onBack={() => {}}>
        <div style={{ height: "14rem", background: "linear-gradient(180deg, #3b2a55, #8f5a52)" }} />
        <h1 style={{ padding: "0 var(--space-6)" }}>Marina</h1>
        <div style={{ height: "60rem" }} />
      </LayerScroll>
    </div>
  );
}

const meta = {
  title: "Shared/Layer scroll",
  component: InALayer,
} satisfies Meta<typeof InALayer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The banner runs to the edge, under the bar and Xovê's scrollbar. */
export const AProfile: Story = {};
