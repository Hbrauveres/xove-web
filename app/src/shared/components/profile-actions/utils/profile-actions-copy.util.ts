import { writtenCode } from "@shared/utils/code-format.util";

/** The toast after copying a code: the only place, with search results, a code is written out. */
export const codeCopied = (name: string, code: string, mine: boolean) =>
  mine ? `Copied your code ${writtenCode(code)}` : `Copied ${name}'s code ${writtenCode(code)}`;

/** The page icon's words. */
export const openLabel = (name: string) => `Open ${name}'s profile`;
