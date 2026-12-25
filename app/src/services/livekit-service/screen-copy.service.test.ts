import type { RemoteParticipant } from "livekit-client";
import { describe, expect, it, vi } from "vitest";
import { Room } from "../../testing/fakes/livekit.fake";
import { ScreenCopyService } from "./screen-copy.service";

/** Someone sharing through the card, and what I'd be shown of it. */
function watching() {
  vi.useFakeTimers();
  const card = new Room().publishCardScreen("P0000002");
  const p = card.p as unknown as RemoteParticipant;
  const changed = vi.fn();
  const copies = new ScreenCopyService(changed);
  const shown = () => (copies.read(p)?.publication.track as unknown) === card.high;
  const freeze = (seconds: number) => {
    card.high.stats = [{ type: "inbound-rtp", kind: "video", totalFreezesDuration: seconds }];
  };
  return { card, p, copies, changed, shown, freeze };
}

describe("which of a card share's tracks I watch", () => {
  it("is the small one until it's on the big player", () => {
    const { copies, p, shown, changed } = watching();
    expect(shown()).toBe(false);
    copies.read(p)?.showBig(true);
    expect(changed).toHaveBeenCalledWith(p);
    expect(shown()).toBe(true);
    copies.read(p)?.showBig(false);
    expect(shown()).toBe(false);
  });

  it("downloads only the one shown", () => {
    const { copies, p, card } = watching();
    copies.read(p);
    expect(card.subscribed()).toEqual([false, true]);
    copies.read(p)?.showBig(true);
    // The big one is asked for; the small one goes once it's there.
    copies.read(p);
    copies.read(p);
    expect(card.subscribed()).toEqual([true, false]);
  });

  it("goes to the small one when the big one freezes, and tries again later", async () => {
    const { copies, p, shown, freeze } = watching();
    freeze(0);
    copies.read(p)?.showBig(true);
    // As the page does on hearing of the change.
    expect(shown()).toBe(true);
    await vi.advanceTimersByTimeAsync(2_000);
    freeze(2);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(shown()).toBe(false);
    freeze(2);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(shown()).toBe(true);
  });

  it("says nothing more once closed", async () => {
    const { copies, p, changed, freeze } = watching();
    copies.read(p)?.showBig(true);
    changed.mockClear();
    copies.close();
    freeze(9);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(changed).not.toHaveBeenCalled();
  });

  it("is nothing for a screen sent as one track", () => {
    const room = new Room();
    room.publishScreen("P0000002");
    const p = room.remoteParticipants.get("P0000002") as unknown as RemoteParticipant;
    expect(new ScreenCopyService(() => {}).read(p)).toBeNull();
  });
});
