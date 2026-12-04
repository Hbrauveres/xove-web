/** Nothing found: part of a code says a code has 8 characters; a name says no one has it. */
export function noneFound(text: string) {
  const typed = text.trim();
  const codeLike = /^[0-9a-z-]+$/i.test(typed) && /\d/.test(typed);
  return codeLike
    ? `No one called "${typed}". A code has 8 characters.`
    : `No one called "${typed}" or with that code.`;
}
