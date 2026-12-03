import type { Profile } from "@services/xove-api-service";

/** A profile as the cache has it: on its way, here, no one's, or failed (with what to say). */
export type ProfileEntry =
  | { status: "loading" }
  | { status: "ready"; profile: Profile }
  | { status: "missing" }
  | { status: "failed"; message: string };
