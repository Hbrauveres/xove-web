import { api, apiErrorMessage } from "@services/xove-api-service";
import { eventStream } from "@services/event-stream-service";
import { ACTION_FAILED, LOAD_FAILED } from "./constants/admin.constants";
import type { AdminState } from "./types/admin.types";
import { listsAfter } from "./utils/admin-event.util";

/**
 * Admin's lists and its actions: one action at a time, its error kept, both lists reloaded after each.
 * While followed, the lists change as the event stream tells them (a new request, a new member).
 */
export class AdminStore {
  private state: AdminState = { lists: null, error: null, busy: false, asking: null };
  private readonly listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getState = () => this.state;

  /** Both lists, from the API. */
  readonly load = async () => {
    try {
      const [requests, members] = await Promise.all([api.admin.pendingRequests(), api.admin.members()]);
      this.set({ lists: { requests, members } });
    } catch (err) {
      this.set({ error: apiErrorMessage(err, LOAD_FAILED) });
    }
  };

  /** Follows the event stream until the returned function is called. */
  readonly follow = () => {
    const subscription = eventStream.events$.subscribe((event) => {
      const lists = listsAfter(this.state.lists, event);
      if (lists !== this.state.lists) this.set({ lists });
    });
    return () => subscription.unsubscribe();
  };

  /** Asks about removing this member (closing any other question), or closes the question. */
  readonly ask = (id: string | null) => this.set({ asking: id });

  readonly approve = (code: string) => this.act(() => api.admin.approve(code));
  readonly decline = (code: string) => this.act(() => api.admin.decline(code));
  readonly remove = (code: string) => this.act(() => api.admin.removeMember(code));

  private async act(action: () => Promise<void>) {
    this.set({ busy: true, error: null });
    try {
      await action();
    } catch (err) {
      this.set({ error: apiErrorMessage(err, ACTION_FAILED) });
    } finally {
      this.set({ busy: false, asking: null });
      await this.load();
    }
  }

  private set(change: Partial<AdminState>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }
}
