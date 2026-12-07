/** The scene's query, kept for the tab: the app's addresses drop it, so a reload reads it back. */
export function harnessQuery(): string {
  if (location.search) sessionStorage.setItem("harness-query", location.search);
  return location.search || (sessionStorage.getItem("harness-query") ?? "");
}

// &long=1: two people with long names, for the places that cap a name: Marina with the longest a
// name can be (32 characters), Rafa with one that fits most places; and me, by my whole name.
const LONG_NAMES: Record<string, string> = {
  Henrique: "Henrique Brauveres",
  Marina: "Maria Eduarda Albuquerque Santos",
  "Marina Costa": "Maria Eduarda Albuquerque Santos",
  Rafa: "Pizza com Fruki",
  "Rafa Lima": "Pizza com Fruki",
};

/** A harness person's name: as written, or their long one with &long=1. */
export function harnessName(name: string): string {
  return new URLSearchParams(harnessQuery()).get("long") === "1" ? (LONG_NAMES[name] ?? name) : name;
}
