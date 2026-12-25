import { describe, expect, it } from "vitest";
import { withGraphicsCard } from "../../testing/factories/graphics-card.factory";
import { cardCanEncode, withCardCodecOnly } from "./card-codec.adapter";

describe("the graphics card's codec", () => {
  it("can encode where the browser says the card does it", async () => {
    withGraphicsCard();
    expect(await cardCanEncode()).toBe(true);
  });

  it("can't where only the processor would do it", async () => {
    withGraphicsCard({ efficient: false });
    expect(await cardCanEncode()).toBe(false);
  });

  it("can't in a browser that can't say", async () => {
    expect(await cardCanEncode()).toBe(false);
  });

  it("is the only one offered while publishing, and the browser is as before after", async () => {
    const card = withGraphicsCard();
    const prefer = card.Transceiver.prototype.setCodecPreferences;
    const add = card.PeerConnection.prototype.addTransceiver;

    await withCardCodecOnly(async () => {
      const connection = new RTCPeerConnection();
      const sender = connection.addTransceiver({ kind: "video" } as MediaStreamTrack);
      sender.setCodecPreferences([]);
    });

    expect(card.offered).toEqual([card.cardCodecs, card.cardCodecs]);
    expect(card.Transceiver.prototype.setCodecPreferences).toBe(prefer);
    expect(card.PeerConnection.prototype.addTransceiver).toBe(add);
  });

  it("puts the browser back when publishing fails", async () => {
    const card = withGraphicsCard();
    const add = card.PeerConnection.prototype.addTransceiver;
    await expect(withCardCodecOnly(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
    expect(card.PeerConnection.prototype.addTransceiver).toBe(add);
  });
});
