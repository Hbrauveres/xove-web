import type { Ref } from "react";

/** Hands an element to a holder's ref, whichever kind it is: a function, or an object to fill. */
export function passRef<T>(ref: Ref<T> | undefined, element: T | null): void {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}
