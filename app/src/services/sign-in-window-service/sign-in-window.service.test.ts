import { describe, expect, it, vi } from "vitest";
import { installFakeWindows } from "@testing/fakes/sign-in-window.fake";
import { signInWindow } from "./sign-in-window.service";

const URL = "/api/oauth2/authorization/google?next=signed-in";

describe("open", () => {
  it("opens Google's window, named, as a popup centred over Xovê", () => {
    installFakeWindows();
    expect(signInWindow.open(URL)).toBe("window");
    expect(window.open).toHaveBeenCalledWith(URL, "xove-google", expect.stringMatching(/^popup,width=500,height=600,/));
  });

  it("lends the window the flag that says it's the window, and keeps none on this tab", () => {
    let flagWhileOpening: string | null = null;
    vi.spyOn(window, "open").mockImplementation(() => {
      flagWhileOpening = sessionStorage.getItem("xove.signInWindow");
      return null;
    });
    signInWindow.open(URL, () => undefined);
    expect(flagWhileOpening).toBe("1");
    expect(signInWindow.isThisTheWindow()).toBe(false);
  });

  it("goes to Google in this tab when the browser blocks the window", () => {
    installFakeWindows().blocked = true;
    const goTo = vi.fn();
    expect(signInWindow.open(URL, goTo)).toBe("tab");
    expect(goTo).toHaveBeenCalledWith(URL);
  });
});

describe("closed", () => {
  it("finds the window again by its name once Google cuts it off, and sees the person close it", () => {
    const browser = installFakeWindows();
    signInWindow.open(URL);
    expect(signInWindow.closed()).toBe(false);

    browser.cutByGoogle();
    expect(signInWindow.closed()).toBe(false);
    expect(window.open).toHaveBeenLastCalledWith("", "xove-google");

    browser.closeByPerson();
    expect(signInWindow.closed()).toBe(true);
    expect(browser.blanks).toEqual([]);
  });

  it("knows the window was closed when its name finds only a new blank window, and closes that one", () => {
    const browser = installFakeWindows();
    signInWindow.open(URL);
    browser.closeByPerson();
    expect(signInWindow.closed()).toBe(true);
    expect(browser.blanks).toEqual([{ closed: true, close: expect.any(Function), location: { href: "about:blank" } }]);
  });

  it("says closed with no window open", () => {
    expect(signInWindow.closed()).toBe(true);
  });
});

describe("show and close", () => {
  it("brings the window to the front, and Cancel closes it, even once Google cut it off", () => {
    const browser = installFakeWindows();
    signInWindow.open(URL);
    browser.cutByGoogle();
    signInWindow.show();
    expect(browser.current?.focused).toBe(1);
    signInWindow.close();
    expect(browser.current?.open).toBe(false);
    expect(signInWindow.closed()).toBe(true);
  });
});

describe("the channel", () => {
  it("carries the window's answer to the page underneath, until it stops listening", () => {
    const heard = vi.fn();
    const stop = signInWindow.onAnswer(heard);

    signInWindow.tell({ kind: "failed", error: "login-failed" });
    expect(heard).toHaveBeenCalledWith({ kind: "failed", error: "login-failed" });

    stop();
    signInWindow.tell({ kind: "done" });
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("ignores anything else on the channel", () => {
    const heard = vi.fn();
    signInWindow.onAnswer(heard);
    new BroadcastChannel("xove-sign-in").postMessage("done");
    expect(heard).not.toHaveBeenCalled();
  });
});
