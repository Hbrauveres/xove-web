/** A name as a search compares it: lowercase, without accents. */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Whether a name holds what was typed, in any case or accent ("mari" finds "Marília"). */
export const nameHolds = (name: string, typed: string) => plain(name).includes(plain(typed.trim()));
