import type { MyProfile, Profile } from "@services/xove-api-service";
import type { ProfileDraft, TextPiece } from "../types/my-profile.types";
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

/** My profile as it's sent with one piece changed: the rest exactly as the API last gave it. */
export const withChange = (mine: MyProfile, change: Partial<ProfileDraft>): ProfileDraft =>
  keptDraft({ ...draftOf(mine.profile), ...change });

/** Whether one piece's ✓ can't go: its rule broken, or a rename past the limit. */
export const pieceProblem = (piece: TextPiece, text: string, mine: MyProfile) =>
  piece === "about"
    ? !!aboutProblem(text)
    : !!nameProblem(text) || renameRefused(withChange(mine, { name: text }), mine);

/** A piece's text as my profile shows it now: nothing written is an empty About. */
export const shownText = (mine: MyProfile, piece: TextPiece) =>
  piece === "name" ? mine.profile.name : (mine.profile.about ?? "");

/** A piece's text as the API keeps it. */
export const tidyPiece = (piece: TextPiece, text: string) => (piece === "name" ? tidyLine(text) : tidyAbout(text));
