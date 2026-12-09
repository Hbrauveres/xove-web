/**
 * Resolves once every picture is decoded, ready to paint at once, or has failed to load: a card drawn after
 * it shows its pictures straight away. No address, nothing to wait for.
 */
export function picturesReady(addresses: readonly (string | null | undefined)[]): Promise<void> {
  const decoding = addresses.flatMap((address) => {
    if (!address) return [];
    const picture = new Image();
    picture.src = address;
    // A browser without decode, or a picture that fails, counts as done: the card then shows what it has.
    return [
      Promise.resolve()
        .then(() => picture.decode())
        .catch(() => undefined),
    ];
  });
  return Promise.all(decoding).then(() => undefined);
}
