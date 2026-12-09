import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { signInWindow } from "@services/sign-in-window-service";
import { installFakeWindows } from "@testing/fakes/sign-in-window.fake";
import { useGoogleSignIn } from "./use-google-sign-in.hook";

const URL = "/api/oauth2/authorization/google?next=signed-in";

function signIn() {
  vi.useFakeTimers();
  const browser = installFakeWindows();
  const onDone = vi.fn();
  const hook = renderHook(() => useGoogleSignIn(onDone));
  act(() => hook.result.current.start(URL));
  return { hook, onDone, browser };
}

describe("useGoogleSignIn", () => {
  it("waits while Google's window is open, and opens only one", () => {
    const { hook } = signIn();
    expect(hook.result.current.state).toEqual({ step: "waiting" });
    act(() => hook.result.current.start(URL));
    expect(window.open).toHaveBeenCalledTimes(1);
  });

  it("doesn't wait when the sign-in went on in this tab", () => {
    installFakeWindows().blocked = true;
    vi.spyOn(signInWindow, "open").mockReturnValue("tab");
    const hook = renderHook(() => useGoogleSignIn(vi.fn()));
    act(() => hook.result.current.start(URL));
    expect(hook.result.current.state).toEqual({ step: "idle" });
  });

  it("carries on once Google signed in", () => {
    const { hook, onDone } = signIn();
    act(() => signInWindow.tell({ kind: "done" }));
    expect(onDone).toHaveBeenCalled();
    expect(hook.result.current.state).toEqual({ step: "idle" });
  });

  it("says a failure's code", () => {
    const { hook, onDone } = signIn();
    act(() => signInWindow.tell({ kind: "failed", error: "email-not-verified" }));
    expect(hook.result.current.state).toEqual({ step: "failed", error: "email-not-verified" });
    expect(onDone).not.toHaveBeenCalled();
  });

  it("keeps waiting when Google cuts the window off, and puts the page back when the person closes it", () => {
    const { hook, browser } = signIn();
    browser.cutByGoogle();
    act(() => vi.advanceTimersByTime(500));
    expect(hook.result.current.state).toEqual({ step: "waiting" });

    browser.closeByPerson();
    act(() => vi.advanceTimersByTime(500));
    expect(hook.result.current.state).toEqual({ step: "idle" });
  });

  it("Show brings the window forward; Cancel closes it and puts the page back", () => {
    const { hook, browser } = signIn();
    act(() => hook.result.current.show());
    expect(browser.current?.focused).toBe(1);
    act(() => hook.result.current.cancel());
    expect(browser.current?.open).toBe(false);
    expect(hook.result.current.state).toEqual({ step: "idle" });
  });

  it("still carries on when Google answers after Cancel", () => {
    const { hook, onDone } = signIn();
    act(() => hook.result.current.cancel());
    act(() => signInWindow.tell({ kind: "done" }));
    expect(onDone).toHaveBeenCalled();
  });
});
