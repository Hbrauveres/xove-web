import { writtenCode } from "@shared/utils/code-format.util";

/** The toast after copying a code: the only place, with search results, a code is written out. */
export const codeCopied = (name: string, code: string, mine: boolean) =>
  mine ? `Copied your code ${writtenCode(code)}` : `Copied ${name}'s code ${writtenCode(code)}`;
