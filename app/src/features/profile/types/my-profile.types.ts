import type { MyProfile, ProfileUpdate } from "@services/xove-api-service";

/** My profile as the page has it: asked for, or why not. */
export type MyProfileState =
  { status: "loading" } | { status: "failed"; message: string } | { status: "ready"; mine: MyProfile };

/** Edit mode's draft of what Save keeps: the name, About and accounts. */
export type ProfileDraft = ProfileUpdate;

/** A change at the API (save, hide a name, an image): its answer is my profile as it now is. */
export type ProfileCall = () => Promise<MyProfile>;

/** A piece of my profile edited in place, as text: the name or About. */
export type TextPiece = "name" | "about";
