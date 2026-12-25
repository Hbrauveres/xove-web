import { describe, expect, it } from "vitest";
import { isCardCodec } from "./card-codec.util";

describe("the card's codec", () => {
  it("is H.264's 42001f profile, sent in packets", () => {
    const h264 = (line: string) => isCardCodec({ mimeType: "video/H264", sdpFmtpLine: line });
    expect(h264("profile-level-id=42001f;packetization-mode=1")).toBe(true);
    expect(h264("profile-level-id=640032;packetization-mode=1")).toBe(false);
    expect(h264("profile-level-id=42001f;packetization-mode=0")).toBe(false);
    expect(isCardCodec({ mimeType: "video/VP9" })).toBe(false);
  });
});
