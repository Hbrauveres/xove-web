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
    const card = withGraphicsCard();
    card.encodingInfo.mockRejectedValueOnce(new TypeError("webrtc isn't a type it knows"));
    expect(await cardCanEncode()).toBe(false);
  });

  it("is the only one offered for the screen's tracks, and the browser is as before after", async () => {
    const card = withGraphicsCard();
    const prefer = card.Transceiver.prototype.setCodecPreferences;
    const add = card.PeerConnection.prototype.addTransceiver;
    const screen = { kind: "video" } as MediaStreamTrack;
    const camera = { kind: "video" } as MediaStreamTrack;

    await withCardCodecOnly([screen], async () => {
      const connection = new RTCPeerConnection();
      connection.addTransceiver(screen).setCodecPreferences([]);
      // A camera turned on at the same moment keeps what LiveKit asks for.
      connection.addTransceiver(camera).setCodecPreferences([]);
    });

    expect(card.offered).toEqual([card.cardCodecs, card.cardCodecs, []]);
    expect(card.Transceiver.prototype.setCodecPreferences).toBe(prefer);
    expect(card.PeerConnection.prototype.addTransceiver).toBe(add);
  });

  it("puts the browser back when publishing fails", async () => {
    const card = withGraphicsCard();
    const add = card.PeerConnection.prototype.addTransceiver;
    await expect(withCardCodecOnly([], () => Promise.reject(new Error("no")))).rejects.toThrow("no");
    expect(card.PeerConnection.prototype.addTransceiver).toBe(add);
  });
});
