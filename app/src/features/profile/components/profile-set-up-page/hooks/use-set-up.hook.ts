import { useCallback, useMemo, useState } from "react";
import { apiErrorMessage } from "@services/xove-api-service";
import { useAuth } from "@shared/stores/auth-store";
import { nameProblem, tidyLine } from "../../../utils/name-check.util";
import { SET_UP_COPY } from "../constants/profile-set-up.constants";
import type { SetUpEditor } from "../types/profile-set-up.types";

/**
 * Set up your profile's own state: the name as it's typed (Google's to start), what's wrong with it (the profile's
 * rules, or the API's refusal), which editor is open, the banner's look while it's edited (for the glow), and
 * Continue: the name saved, then on to the room.
 */
export function useSetUp(googleName: string) {
  const { setUp } = useAuth();
  const [name, setName] = useState(googleName);
  const [refused, setRefused] = useState<string | null>(null);
  const [going, setGoing] = useState(false);
  const [editor, setEditor] = useState<SetUpEditor>(null);
  const [look, setLook] = useState<string | null>(null);
  const problem = nameProblem(name);
  const type = useCallback((typed: string) => {
    setName(typed);
    setRefused(null);
  }, []);
  const go = useCallback(() => {
    if (problem) return;
    setGoing(true);
    setUp(tidyLine(name))
      .catch((e: unknown) => setRefused(apiErrorMessage(e, SET_UP_COPY.failed)))
      .finally(() => setGoing(false));
  }, [problem, setUp, name]);
  const open = useCallback((which: SetUpEditor) => {
    setEditor(which);
    setLook(null);
  }, []);
  const close = useCallback(() => open(null), [open]);
  const wrong = problem ?? refused;
  return useMemo(
    () => ({ name, type, wrong, going, go, editor, open, close, look, setLook }),
    [name, type, wrong, going, go, editor, open, close, look],
  );
}
