import { RENAME_MINUTES, RENAMES } from "../../../constants/profile-rules.constants";

/** The name can't change now: when it can, at the person's own time ("14:52"). */
export function renameLimitText(nextAt: string): string {
  const at = new Date(nextAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `You've changed your name ${RENAMES} times in ${RENAME_MINUTES} minutes. Next change at ${at}.`;
}
