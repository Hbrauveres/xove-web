import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clockUser, onFakeClock } from "../../../../../testing/factories/clock.factory";
import type { ConnectionState } from "@services/livekit-service";
import type { ActivityEvent, Friend } from "../../../types/room-view.types";
import { HeaderActivityPill } from "./header-activity-pill.component";

const people = (): Friend[] => [
  { id: "P0000099", name: "Henrique", hue: 210, online: true },
  { id: "P0000003", name: "Ana", hue: 300, online: true },
  { id: "P0000009", name: "Diego", hue: 90, online: true },
];
// A fresh id per event: they only need to differ, and a counter at file level would carry over.
const ev = (kind: ActivityEvent["kind"], actorId: string, stream?: "screen" | "camera"): ActivityEvent => ({
  id: crypto.randomUUID(),
  kind,
  actorId,
  at: Date.now(),
  ...(stream ? { stream } : {}),
});

function Pill({ events, connection = "connected" }: { events: ActivityEvent[]; connection?: ConnectionState }) {
  return (
    <HeaderActivityPill
      events={events}
      people={people()}
      meId="P0000099"
      connection={connection}
      isLive={() => true}
      watching={null}
      onWatch={vi.fn()}
    />
  );
}

// A fixed clock: "now" is the same whenever the tests run.
beforeEach(() => {
  onFakeClock();
});

const pill = () => screen.getByRole("button", { name: /^Activity|Connection/ });

describe("the activity pill", () => {
  it("counts events that came in while the list was open as seen once it closes", async () => {
    const user = clockUser();
    const first = [ev("joined", "P0000009")];
    const { rerender } = render(<Pill events={first} />);
    await user.click(pill());

    rerender(<Pill events={[...first, ev("left", "P0000009")]} />);
    await user.keyboard("{Escape}");

    expect(pill()).toHaveAccessibleName("Activity: Diego left, now");
    expect(pill()).toHaveFocus();
  });

  it("shows the latest event with how long ago, and counts the new ones", () => {
    const first = [ev("joined", "P0000009")];
    const { rerender } = render(<Pill events={first} />);
    expect(pill()).toHaveTextContent("Diego joined");
    expect(pill()).toHaveTextContent("now");

    rerender(<Pill events={[...first, ev("started", "P0000003", "screen")]} />);

    expect(pill()).toHaveTextContent("Ana started sharing");
    expect(pill()).toHaveAccessibleName("Activity: Ana started sharing, now, 2 new");
  });

  it("opens the list on a click, and the new ones count as seen", async () => {
    const user = clockUser();
    render(<Pill events={[ev("joined", "P0000009"), ev("started", "P0000003", "screen")]} />);

    await user.click(pill());

    const list = screen.getByRole("dialog", { name: "Activity" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(pill()).toHaveAccessibleName("Activity: Ana started sharing, now");
  });

  it("says when the connection drops, then shows the latest event again", () => {
    const events = [ev("joined", "P0000009")];
    const { rerender } = render(<Pill events={events} connection="reconnecting" />);
    expect(pill()).toHaveAccessibleName("Connection dropped. Reconnecting");
    expect(pill()).toHaveTextContent("Connection dropped. Reconnecting…");

    act(() => {
      rerender(<Pill events={[...events, ev("reconnected", "P0000099")]} connection="connected" />);
    });
    expect(pill()).toHaveTextContent("Reconnected");
  });

  it("has a calm line before anything happened", () => {
    render(<Pill events={[]} />);
    expect(pill()).toHaveTextContent("Nothing new yet");
  });
});
