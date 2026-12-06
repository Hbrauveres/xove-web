import { loadAdminView, saveAdminView } from "@services/preferences-service";

/**
 * Whether an admin chose to see what only admins see (the names people hid, a delete on every comment):
 * one value for the page, read from this browser the first time it's asked, saved as it changes.
 */
export class AdminViewStore {
  private value: boolean | undefined;
  private readonly listeners = new Set<() => void>();

  readonly current = () => (this.value ??= loadAdminView());

  readonly set = (on: boolean) => {
    this.value = on;
    saveAdminView(on);
    this.listeners.forEach((l) => l());
  };

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Only for tests: back to how the page started, nothing read yet and no listener. */
  reset() {
    this.value = undefined;
    this.listeners.clear();
  }
}

/** The page's one admin view. */
export const adminViewStore = new AdminViewStore();
