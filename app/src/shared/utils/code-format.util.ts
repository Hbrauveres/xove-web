import { CODE_HALF } from "../constants/code.constants";

/** A code as people read it: in capitals, its two halves apart (K7Q4-M2XP). */
export const writtenCode = (code: string) => `${code.slice(0, CODE_HALF)}-${code.slice(CODE_HALF)}`.toUpperCase();

/** A typed code as the API keeps it: in capitals, without its hyphen. */
export const codeIn = (typed: string) => typed.trim().replace(/-/g, "").toUpperCase();
