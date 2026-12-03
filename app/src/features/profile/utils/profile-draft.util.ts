import type { MyProfile, Profile } from "@services/xove-api-service";
import type { ProfileDraft } from "../types/my-profile.types";
import { aboutProblem, nameProblem, tidyAbout, tidyLine } from "./name-check.util";

/** A profile as edit mode starts from. */
export const draftOf = (profile: Profile): ProfileDraft => ({
  name: profile.name,
  about: profile.about ?? "",
  accounts: profile.accounts,
});

/** The draft as it's sent: tidied as the API keeps it. */
export const keptDraft = (draft: ProfileDraft): ProfileDraft => ({
  name: tidyLine(draft.name),
  about: tidyAbout(draft.about),
  accounts: draft.accounts,
});

/** The name is new, and no change is left for now. */
export const renameRefused = (draft: ProfileDraft, mine: MyProfile | null) =>
  !!mine && tidyLine(draft.name) !== mine.profile.name && mine.nameChangesLeft === 0;

/** Whether Save can't go: a rule broken, or a rename past the limit. */
export const draftProblem = (draft: ProfileDraft, mine: MyProfile | null) =>
  !!nameProblem(draft.name) || !!aboutProblem(draft.about) || renameRefused(draft, mine);
