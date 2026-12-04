import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clockUser, onFakeClock } from "../../../../../testing/factories/clock.factory";
import type { ConnectionState } from "@services/livekit-service";
import type { ActivityEvent, Friend } from "../../../types/room-view.types";
import { MemoryRouter } from "react-router";
import { HeaderBell } from "./header-bell.component";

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

function Bell({ events, connection = "connected" }: { events: ActivityEvent[]; connection?: ConnectionState }) {
  return (
    <MemoryRouter initialEntries={["/room"]}>
      <HeaderBell
        events={events}
        people={people()}
        meId="P0000099"
        connection={connection}
        isLive={() => true}
        watching={null}
        onWatch={vi.fn()}
      />
    </MemoryRouter>
  );
}

// A fixed clock: "now" is the same whenever the tests run.
beforeEach(() => {
  onFakeClock();
});

const bell = () => screen.getByRole("button", { name: /^Activity|Connection/ });

describe("the bell", () => {
  it("counts events that came in while the list was open as seen once it closes", async () => {
    const user = clockUser();
    const first = [ev("joined", "P0000009")];
    const { rerender } = render(<Bell events={first} />);
    await user.click(bell());

    rerender(<Bell events={[...first, ev("left", "P0000009")]} />);
    await user.keyboard("{Escape}");

    expect(bell()).toHaveAccessibleName("Activity: Diego left, now");
    expect(bell()).toHaveFocus();
  });

  it("counts the new ones on its corner, and says the latest with how long ago", () => {
    const first = [ev("joined", "P0000009")];
    const { rerender } = render(<Bell events={first} />);
    expect(bell()).toHaveAccessibleName("Activity: Diego joined, now, 1 new");

    rerender(<Bell events={[...first, ev("started", "P0000003", "screen")]} />);

    expect(bell()).toHaveTextContent("2");
    expect(bell()).toHaveAccessibleName("Activity: Ana started sharing, now, 2 new");
  });

  it("opens the list on a click, and the new ones count as seen", async () => {
    const user = clockUser();
    render(<Bell events={[ev("joined", "P0000009"), ev("started", "P0000003", "screen")]} />);

    await user.click(bell());

    const list = screen.getByRole("dialog", { name: "Activity" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(bell()).toHaveAccessibleName("Activity: Ana started sharing, now");
  });

  it("says when the connection drops, with no count, then the latest event again", () => {
    const events = [ev("joined", "P0000009")];
    const { rerender } = render(<Bell events={events} connection="reconnecting" />);
    expect(bell()).toHaveAccessibleName("Connection dropped. Reconnecting");
    expect(bell()).toHaveTextContent("");

    act(() => {
      rerender(<Bell events={[...events, ev("reconnected", "P0000099")]} connection="connected" />);
    });
    expect(bell()).toHaveAccessibleName(/^Activity: Reconnected/);
  });
});
