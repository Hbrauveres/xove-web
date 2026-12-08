import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Tabs } from "./tabs.component";
import type { TabItem } from "@shared/types/tab-item.types";

type Key = "screen" | "camera" | "voice";

/** The settings' three tabs, on a panel. */
function Example({ live = [] as Key[], screenUsable = true }) {
  const tabs: TabItem<Key>[] = [
    {
      key: "screen",
      label: "Screen",
      icon: "screen-share",
      live: live.includes("screen"),
      unavailable: screenUsable ? undefined : { reason: "This browser can't share a screen", icon: "screen-off" },
    },
    { key: "camera", label: "Camera", icon: "camera-on", live: live.includes("camera") },
    { key: "voice", label: "Voice", icon: "mic", live: live.includes("voice") },
  ];
  const [chosen, setChosen] = useState<Key>(screenUsable ? "screen" : "camera");
  return (
    <div style={{ width: 300, padding: "var(--space-2-5)", background: "var(--panel)", color: "var(--text)" }}>
      <Tabs
        tabs={tabs}
        chosen={chosen}
        onChoose={setChosen}
        panel={(k) => <p style={{ margin: "var(--space-3) 0", fontSize: "var(--text-xs)" }}>The {k} settings.</p>}
      />
    </div>
  );
}

/** The banner editor's two tabs: words alone, each panel its own height. */
function Words() {
  const [chosen, setChosen] = useState<"colours" | "image">("colours");
  return (
    <div style={{ width: 300, padding: "var(--space-2-5)", background: "var(--surface)", color: "var(--text)" }}>
      <Tabs
        tabs={[
          { key: "colours", label: "Colours" },
          { key: "image", label: "Image" },
        ]}
        chosen={chosen}
        onChoose={setChosen}
        fit="each"
        look="words"
        panel={(k) => (
          <p style={{ margin: "var(--space-3) 0", fontSize: "var(--text-xs)" }}>
            {k === "colours" ? "The colours, their sliders and their locks: a taller panel." : "The picture."}
          </p>
        )}
      />
    </div>
  );
}

function Pill() {
  const [chosen, setChosen] = useState<"people" | "chat">("people");
  return (
    <div style={{ width: 320, padding: "var(--space-2-5)", background: "var(--surface)", color: "var(--text)" }}>
      <Tabs
        tabs={[
          { key: "people", label: "People", count: 7 },
          { key: "chat", label: "Chat" },
        ]}
        chosen={chosen}
        onChoose={setChosen}
        look="pill"
        panel={(k) => <p style={{ margin: "var(--space-3) 0", fontSize: "var(--text-xs)" }}>{k}</p>}
      />
    </div>
  );
}

const meta = {
  title: "Shared/Tabs",
  component: Example,
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three tabs, the first chosen. */
export const Default: Story = {};
/** The live dot on what's live. */
export const Live: Story = { args: { live: ["screen", "voice"] } };
/** One that can't be used here, greyed in place. */
export const Unavailable: Story = { args: { screenUsable: false } };
/** Words alone, underlined; each panel its own height, switched in four steps. */
export const WordsEachFits: Story = { render: () => <Words /> };

/** A drawer's header: words in a pill, a count after People. */
export const PillWithCount: Story = { render: () => <Pill /> };
