import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { aUser } from "@testing/fakes/api.fake";
import { openEventSources, sendEvent } from "@testing/fakes/event-source.fake";
import type { AuthState } from "../types/auth.types";
import { useAuthEvents } from "./use-auth-events.hook";

describe("useAuthEvents", () => {
  it("opens the stream while someone is signed in, and closes it when they sign out", () => {
    const { rerender } = renderHook(({ signedIn }) => useAuthEvents(signedIn, () => undefined), {
      initialProps: { signedIn: true },
    });
    expect(openEventSources()).toHaveLength(1);

    rerender({ signedIn: false });

    expect(openEventSources()).toHaveLength(0);
  });

  it("changes who's signed in with what the stream says about them", () => {
    let state: AuthState = { status: "signedIn", me: aUser({ status: "PENDING" }) };
    const update = vi.fn((next: (s: AuthState) => AuthState) => {
      state = next(state);
    });
    renderHook(() => useAuthEvents(true, update));

    sendEvent("access.updated", { status: "MEMBER" });

    expect(state).toMatchObject({ me: { status: "MEMBER" } });
  });

  it("opens nothing for someone signed out", () => {
    renderHook(() => useAuthEvents(false, () => undefined));

    expect(openEventSources()).toHaveLength(0);
  });
});
