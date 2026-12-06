// Whether the fake voices are hushed: a record turns it on while it's taken (e2e/support/still-moment.ts),
// so every voice is silent for it, and off again.
type Hush = { __xoveHush?: boolean };

/** Whether the voices must stay silent now. */
export const hushed = (): boolean => (window as Hush).__xoveHush === true;
