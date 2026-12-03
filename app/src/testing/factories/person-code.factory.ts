/** A made-up code for a test person: 7 → "P0000007". Real codes are random. */
export const codeOf = (n: number) => `P${String(n).padStart(7, "0")}`;

/** My code in the fake API. */
export const MY_CODE = codeOf(999);
