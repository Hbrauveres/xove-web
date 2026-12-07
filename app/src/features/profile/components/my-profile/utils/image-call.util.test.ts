import { expect, it } from "vitest";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { MY_CODE } from "../../../../../testing/factories/person-code.factory";
import { aRecentImage } from "../../../../../testing/factories/recent-image.factory";
import { imageCall } from "./image-call.util";

const mine = () => ({ profile: aProfile({ code: MY_CODE }), nameChangesLeft: 3, nextNameChangeAt: null });

it("sends a new photo with its crop", async () => {
  const server = installFakeApi();
  const file = new Blob(["jpg"], { type: "image/jpeg" });

  await imageCall("picture", { kind: "upload", file, crop: { x: 1, y: 2, w: 64, h: 64 } })(mine());

  expect(server.calls.at(-1)).toMatchObject({ method: "PUT", path: "/api/me/picture", body: { x: "1", w: "64" } });
});

it("sends only the crop for an original already kept", async () => {
  const server = installFakeApi();
  server.originals.banner = [aRecentImage({ code: "BANNER01" })];

  await imageCall("banner", { kind: "crop", original: "BANNER01", crop: { x: 0, y: 0, w: 300, h: 100 } })(mine());

  expect(server.calls.at(-1)).toMatchObject({ method: "PUT", path: "/api/me/banner/crop" });
});
