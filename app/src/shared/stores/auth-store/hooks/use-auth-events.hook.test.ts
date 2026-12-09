import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { aUser } from "@testing/fakes/api.fake";
import { openEventSources, sendEvent } from "@testing/fakes/event-source.fake";
import type { AuthState } from "../types/auth.types";
import { useAuthEvents } from "./use-auth-events.hook";

const signedIn: { who: string | null } = { who: "P0000001" };

describe("useAuthEvents", () => {
  it("opens the stream while someone is signed in, and closes it when they sign out", () => {
    const { rerender } = renderHook(
      ({ who }: { who: string | null }) =>
        useAuthEvents(
          who,
          () => undefined,
          () => undefined,
        ),
      {
        initialProps: signedIn,
      },
    );
    expect(openEventSources()).toHaveLength(1);

    rerender({ who: null });

    expect(openEventSources()).toHaveLength(0);
  });

  it("opens a new stream when another person signs in, the first one's closed", () => {
    const { rerender } = renderHook(
      ({ who }: { who: string | null }) =>
        useAuthEvents(
          who,
          () => undefined,
          () => undefined,
        ),
      { initialProps: { who: "P0000001" } },
    );
    const first = openEventSources()[0];

    rerender({ who: "P0000002" });

    expect(openEventSources()).toHaveLength(1);
    expect(openEventSources()[0]).not.toBe(first);
  });

  it("changes who's signed in with what the stream says about them", () => {
    let state: AuthState = { status: "signedIn", me: aUser({ status: "PENDING" }) };
    const update = vi.fn((next: (s: AuthState) => AuthState) => {
      state = next(state);
    });
    renderHook(() => useAuthEvents("P0000001", update, () => undefined));

    sendEvent("access.updated", { status: "MEMBER" });

    expect(state).toMatchObject({ me: { status: "MEMBER" } });
  });

  it("opens nothing for someone signed out", () => {
    renderHook(() =>
      useAuthEvents(
        null,
        () => undefined,
        () => undefined,
      ),
    );

    expect(openEventSources()).toHaveLength(0);
  });

  it("checks who's signed in again when the API refuses the stream", () => {
    const onRefused = vi.fn();
    renderHook(() => useAuthEvents("P0000001", () => undefined, onRefused));

    openEventSources()[0]?.refuse();

    expect(onRefused).toHaveBeenCalledTimes(1);
  });
});
