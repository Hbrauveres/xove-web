/** The first word of a whole name, for "Continue as …". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
