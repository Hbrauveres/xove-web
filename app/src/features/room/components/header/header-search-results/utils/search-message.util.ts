import type { PersonResult } from "@services/xove-api-service";
import { codeIn } from "@shared/utils/code-format.util";

/** The results' heading: "Code" when a whole code found its person, else how many have that name. */
export function searchHeading(text: string, results: PersonResult[]) {
  if (results.length === 1 && results[0]?.code === codeIn(text)) return "Code";
  return `${results.length} ${results.length === 1 ? "person" : "people"} named "${text.trim()}"`;
}

/** Nothing found: part of a code says a code has 8 characters; a name says no one has it. */
export function noneFound(text: string) {
  const typed = text.trim();
  const codeLike = /^[0-9a-z-]+$/i.test(typed) && /\d/.test(typed);
  return codeLike
    ? `No one called "${typed}". A code has 8 characters.`
    : `No one called "${typed}" or with that code.`;
}
