/** A person's whole name, as they wrote it (trimmed, inner spaces as one); "Someone" without a name. */
export const wholeName = (name: string | null | undefined) => name?.trim().replace(/\s+/g, " ") || "Someone";
