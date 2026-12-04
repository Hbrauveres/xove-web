import { useProfile } from "@shared/stores/profile-cache-store";
import { NO_ONE } from "../../constants/profile-words.constants";
import { ProfileComments } from "../profile-comments";
import { ProfileMessage } from "../profile-message";
import { ProfileView } from "../profile-view";
import type { SomeonesProfileProps } from "./types/someones-profile.types";

/** Someone else's profile: read-only, no edit control anywhere; one nobody has says so. */
export function SomeonesProfile({ code, place }: SomeonesProfileProps) {
  const entry = useProfile(code);
  if (entry.status === "loading") return <ProfileMessage text="Loading…" />;
  if (entry.status === "failed") return <ProfileMessage text={entry.message} />;
  if (entry.status === "missing") return <ProfileMessage text={NO_ONE} heading />;
  const { profile } = entry;
  return (
    <ProfileView
      profile={profile}
      mine={false}
      place={place}
      comments={<ProfileComments code={profile.code} ownerName={profile.name} mine={false} />}
    />
  );
}
