import { describe, expect, it } from "vitest";
import { aUser, installFakeApi } from "../../testing/fakes/api.fake";
import { aRecentImage } from "../../testing/factories/recent-image.factory";
import { api, ApiError } from "./xove-api.service";

describe("api client", () => {
  it("reads an empty answer as nothing", async () => {
    installFakeApi();

    await expect(api.room.cancel()).resolves.toBeNull();
  });

  it("sends the CSRF token from the cookie on POST", async () => {
    const server = installFakeApi();
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.requestAccess("hi");

    const call = server.calls.at(-1)!;
    expect(call.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    expect(call.body).toEqual({ message: "hi" });
  });

  it("does not send the CSRF header on GET", async () => {
    const server = installFakeApi({ members: [] });
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.admin.members();

    expect(server.calls.at(-1)!.headers["X-XSRF-TOKEN"]).toBeUndefined();
  });

  it("says what a stream shows and which connection and track send it when starting one", async () => {
    const server = installFakeApi();

    await api.streams.start(
      "screen",
      { participantSid: "PA_me", trackSid: "TR_screen" },
      // The frame rate stays in the browser: the API isn't told.
      { quality: "720p", mode: "sharp", fps: 60 },
    );

    expect(server.calls.at(-1)!.path).toBe("/api/streams");
    expect(server.calls.at(-1)!.body).toEqual({
      kind: "screen",
      participantSid: "PA_me",
      trackSid: "TR_screen",
      quality: "720p",
      mode: "sharp",
    });
  });

  it("reports what's on my stage, or an empty stage as {}", async () => {
    const server = installFakeApi();
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.streams.watching({ sharerCode: "P0000007", kind: "camera" });
    expect(server.calls.at(-1)).toMatchObject({
      method: "PUT",
      path: "/api/streams/watching",
      body: { sharerCode: "P0000007", kind: "camera" },
    });
    expect(server.calls.at(-1)!.headers["X-XSRF-TOKEN"]).toBe("abc-123");

    await api.streams.watching(null);
    expect(server.calls.at(-1)!.body).toEqual({});
  });

  it("Set up your profile's Continue sends the name, with the CSRF token", async () => {
    const server = installFakeApi({ me: aUser({ name: "Ana", setUp: true }) });
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.setUpMe("Aninha");

    const call = server.calls.at(-1)!;
    expect(call.method + " " + call.path).toBe("POST /api/me/set-up");
    expect(call.body).toEqual({ name: "Aninha" });
    expect(call.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    expect(server.me).toMatchObject({ name: "Aninha", setUp: false });
  });

  it("Continue as … tells the API it's me, with the CSRF token", async () => {
    const server = installFakeApi({ me: aUser({ confirm: true }) });
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.confirmMe();

    const call = server.calls.at(-1)!;
    expect(call.method + " " + call.path).toBe("POST /api/me/confirm");
    expect(call.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    expect(server.me?.confirm).toBe(false);
  });

  it("sends an empty message as null", async () => {
    const server = installFakeApi();
    await api.requestAccess("   ");
    expect(server.calls.at(-1)!.body).toEqual({ message: null });
  });

  it("uses the API's message when a request fails", async () => {
    const server = installFakeApi();
    server.failures.set("POST /api/access-requests", {
      status: 409,
      body: { detail: "Your request is already waiting for approval" },
    });

    await expect(api.requestAccess("again")).rejects.toMatchObject({
      status: 409,
      message: "Your request is already waiting for approval",
    });
  });

  it("falls back to a readable message when the body is empty", async () => {
    installFakeApi();
    const error = await api.me().catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe("Your session ended. Sign in again.");
  });

  it("sends a search's text as it was typed, safely in the address", async () => {
    const server = installFakeApi();

    await api.people.find("ana & bia");

    expect(server.calls.at(-1)!.path).toBe("/api/people?q=ana%20%26%20bia");
  });

  it("uploads an image as a form, with the CSRF token and no JSON type", async () => {
    const server = installFakeApi();
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.myProfile.uploadImage("banner", new Blob(["png"], { type: "image/png" }));

    const call = server.calls.at(-1)!;
    expect(call).toMatchObject({ method: "PUT", path: "/api/me/banner" });
    expect(call.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    expect(call.headers["Content-Type"]).toBeUndefined();
    expect(call.body).toHaveProperty("file");
  });

  it("sends a crop with the uploaded photo, in its pixels, as whole numbers", async () => {
    const server = installFakeApi();

    await api.myProfile.uploadImage("picture", new Blob(["jpg"], { type: "image/jpeg" }), {
      x: 10,
      y: 20,
      w: 300,
      h: 300,
    });

    const call = server.calls.at(-1)!;
    expect(call).toMatchObject({ method: "PUT", path: "/api/me/picture" });
    expect(call.body).toMatchObject({ x: "10", y: "20", w: "300", h: "300" });
  });

  it("names each original by its code in the calls that list, cut again and forget them", async () => {
    const server = installFakeApi();
    server.originals.picture = [aRecentImage({ code: "K7Q4M2XP" }), aRecentImage({ code: "M2XPK7Q4", inUse: true })];
    document.cookie = "XSRF-TOKEN=abc-123";

    await api.myProfile.recentImages("banner");
    expect(server.calls.at(-1)).toMatchObject({ method: "GET", path: "/api/me/banner/recent" });
    await api.myProfile.cropImage("picture", "K7Q4M2XP", { x: 0, y: 0, w: 64, h: 64 });
    expect(server.calls.at(-1)).toMatchObject({
      method: "PUT",
      path: "/api/me/picture/crop",
      body: { original: "K7Q4M2XP", x: 0, y: 0, w: 64, h: 64 },
    });
    expect(server.calls.at(-1)!.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    await api.myProfile.forgetImage("picture", "M2XPK7Q4");
    expect(server.calls.at(-1)).toMatchObject({ method: "DELETE", path: "/api/me/picture/originals/M2XPK7Q4" });
  });

  it("saves my banner's look as JSON, with the CSRF token", async () => {
    const server = installFakeApi();
    document.cookie = "XSRF-TOKEN=abc-123";
    const look = {
      shows: "colours" as const,
      colours: { type: "bars" as const, colours: [{ colour: "#7b3fd6", strength: 70, x: 20, y: 80 }] },
    };

    const mine = await api.myProfile.saveBannerLook(look);

    const call = server.calls.at(-1)!;
    expect(call).toMatchObject({ method: "PUT", path: "/api/me/banner-look", body: look });
    expect(call.headers["X-XSRF-TOKEN"]).toBe("abc-123");
    expect(mine.profile).toMatchObject({ bannerShows: "colours", bannerColours: look.colours });
  });
});
