import { useEffect, useState, useSyncExternalStore } from "react";
import type { PersonCode } from "@services/xove-api-service";
import { loadInviteAnswered, saveInviteAnswered } from "@services/preferences-service";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { PROFILES_DAY } from "../constants/room-profile-invite.constants";
import type { ProfileInvite } from "../types/room-profile-invite.types";
import { inviteDue } from "../utils/invite-due.util";

/**
 * The invite to set up my profile: my profile when it's due (asked for only until this browser
 * answers), and the two answers. Either one is kept, so it never shows again here; Set up then opens
 * my profile over the room.
 */
export function useProfileInvite(code: PersonCode): ProfileInvite {
  const [answered, setAnswered] = useState(loadInviteAnswered);
  const entry = useSyncExternalStore(profileCacheStore.subscribe, () => profileCacheStore.entry(code));
  const openScreen = useOpenScreen();
  useEffect(() => {
    if (!answered) void profileCacheStore.load(code);
  }, [code, answered]);
  const answer = () => {
    saveInviteAnswered();
    setAnswered(true);
  };
  const due = entry.status === "ready" && inviteDue(entry.profile, answered, PROFILES_DAY);
  return {
    profile: due ? entry.profile : null,
    setUp: () => {
      answer();
      openScreen(`/u/${code}`);
    },
    notNow: answer,
  };
}
