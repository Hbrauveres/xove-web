import { useCallback, useEffect, useRef, useState } from "react";
import type { AskStep } from "../types/profile-remove-all.types";

/**
 * A question asked in place before something that can't be undone: `ask` opens it and puts the focus
 * on its last button (Cancel, the safe one); `back` closes it and returns the focus to the button that
 * asked. Each button is found inside its own box, so the buttons need no refs of their own.
 */
export function useAskFirst() {
  const [step, setStep] = useState<AskStep>("rest");
  const restBox = useRef<HTMLDivElement>(null);
  const askBox = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    if (step === "asking") askBox.current?.querySelector<HTMLButtonElement>("button:last-of-type")?.focus();
    if (step === "back") restBox.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [step]);

  const ask = useCallback(() => setStep("asking"), []);
  const back = useCallback(() => setStep("back"), []);
  const done = useCallback(() => setStep("rest"), []);
  return { asking: step === "asking", ask, back, done, restBox, askBox };
}
