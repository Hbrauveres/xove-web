import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AskStep } from "../types/profile-remove-all.types";

/**
 * A question asked in place before something that can't be undone: `ask` opens it and puts the focus
 * on the safe answer (`safeButton`, Cancel); `back` closes it and returns the focus to the button that
 * asked (`askButton`); `done` closes it once answered.
 */
export function useAskFirst() {
  const [step, setStep] = useState<AskStep>("rest");
  const askButton = useRef<HTMLButtonElement>(null);
  const safeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (step === "asking") safeButton.current?.focus();
    if (step === "back") askButton.current?.focus();
  }, [step]);

  const ask = useCallback(() => setStep("asking"), []);
  const back = useCallback(() => setStep("back"), []);
  const done = useCallback(() => setStep("rest"), []);
  const asking = step === "asking";
  return useMemo(() => ({ asking, ask, back, done, askButton, safeButton }), [asking, ask, back, done]);
}
