import { api, apiErrorMessage, ApiError, type PersonCode, type Profile } from "@services/xove-api-service";
import { eventStream, type XoveEvent } from "@services/event-stream-service";
import { LOADING, NOT_FOUND, PROFILE_UNREACHABLE } from "./constants/profile-cache.constants";
import type { ProfileEntry } from "./types/profile-entry.types";
import { profileAfter } from "./utils/profile-event.util";

/**
 * Profiles fetched by code, kept for the visit: a popup opened twice asks the API once. My own
 * save puts my new profile in at once; a failure is forgotten, so the next look asks again. Anyone's
 * change comes on the tab's event stream, so an open popup or page shows it in place; after the stream's
 * fresh snapshot (it was down), the next look asks again.
 */
export class ProfileCacheStore {
  private readonly entries = new Map<PersonCode, ProfileEntry>();
  private readonly listeners = new Set<() => void>();
  /** The events that came while a profile was being asked for: applied to its answer. */
  private readonly whileLoading = new Map<PersonCode, XoveEvent[]>();
  /** Kept from before the stream's last snapshot: a change while it was down may be missing, so asked again. */
  private readonly stale = new Set<PersonCode>();

  constructor() {
    eventStream.events$.subscribe((event) => {
      if (event.type === "snapshot") for (const code of this.entries.keys()) this.stale.add(code);
      for (const waiting of this.whileLoading.values()) waiting.push(event);
      for (const [code, entry] of this.entries) {
        const next = profileAfter(entry, event);
        if (next && next !== entry) this.set(code, next);
      }
    });
  }

  /** What the cache has for this code; loading until asked and answered. */
  readonly entry = (code: PersonCode): ProfileEntry => this.entries.get(code) ?? LOADING;

  /** Asks the API for a profile it doesn't have yet (or one that failed). */
  readonly load = async (code: PersonCode) => {
    const known = this.entries.get(code);
    const again = this.stale.delete(code);
    if (known && known.status !== "failed" && !again) return;
    // A stale profile stays shown while it's asked again.
    if (known?.status !== "ready") this.set(code, LOADING);
    const waiting: XoveEvent[] = [];
    this.whileLoading.set(code, waiting);
    try {
      const answer: ProfileEntry = { status: "ready", profile: await api.people.profile(code) };
      this.set(
        code,
        waiting.reduce<ProfileEntry>((entry, event) => profileAfter(entry, event) ?? entry, answer),
      );
    } catch (e) {
      const missing = e instanceof ApiError && e.status === NOT_FOUND;
      const message = apiErrorMessage(e, PROFILE_UNREACHABLE);
      this.set(code, missing ? { status: "missing" } : { status: "failed", message });
    } finally {
      this.whileLoading.delete(code);
    }
  };

  /** A profile just saved (my own): shown everywhere at once. */
  readonly put = (profile: Profile) => this.set(profile.code, { status: "ready", profile });

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Only for tests: empty, with no listener. */
  reset() {
    this.entries.clear();
    this.whileLoading.clear();
    this.stale.clear();
    this.listeners.clear();
  }

  private set(code: PersonCode, entry: ProfileEntry) {
    this.entries.set(code, entry);
    this.listeners.forEach((l) => l());
  }
}

/** The app's one profile cache. */
export const profileCacheStore = new ProfileCacheStore();
