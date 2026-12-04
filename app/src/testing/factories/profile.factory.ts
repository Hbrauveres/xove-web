import type { Profile } from "@services/xove-api-service";
import { codeOf } from "./person-code.factory";

/** A member's profile, plain unless said otherwise. */
export const aProfile = (overrides: Partial<Profile> = {}): Profile => ({
  code: codeOf(7),
  name: "Marina",
  previousNames: [],
  about: null,
  accounts: [],
  picture: null,
  banner: null,
  ...overrides,
});
