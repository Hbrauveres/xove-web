import { describe, expect, it, vi } from "vitest";
import { AdminViewStore } from "./admin-view.store";

describe("the admin view's store", () => {
  it("starts from what this browser saved", () => {
    localStorage.setItem("xove.admin.view", "true");
    expect(new AdminViewStore().current()).toBe(true);
  });

  it("is off when nothing was saved", () => {
    expect(new AdminViewStore().current()).toBe(false);
  });

  it("saves a change and tells whoever listens", () => {
    const store = new AdminViewStore();
    const heard = vi.fn();
    store.subscribe(heard);
    store.set(true);
    expect(store.current()).toBe(true);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(new AdminViewStore().current()).toBe(true);
  });

  it("stops telling a listener that left", () => {
    const store = new AdminViewStore();
    const heard = vi.fn();
    store.subscribe(heard)();
    store.set(true);
    expect(heard).not.toHaveBeenCalled();
  });
});
