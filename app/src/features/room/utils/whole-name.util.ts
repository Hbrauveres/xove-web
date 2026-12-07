/** A person's whole name, as they wrote it (trimmed, inner spaces as one); `otherwise` without a name. */
export const wholeName = (name: string | null | undefined, otherwise = "Someone") =>
  name?.trim().replace(/\s+/g, " ") || otherwise;
