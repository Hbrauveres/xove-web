/** Waits for a send, then closes its box when it worked; answers why when it didn't. */
export async function closeWhenSent(refused: Promise<string | null>, close: () => void): Promise<string | null> {
  const why = await refused;
  if (!why) close();
  return why;
}
