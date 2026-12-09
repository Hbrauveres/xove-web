import { PICTURE_WAIT_MS } from "../constants/people-row.constants";

/**
 * Resolves once every picture is decoded, ready to paint at once, or has failed to load, or after
 * `PICTURE_WAIT_MS` at most (a stuck request): a card drawn after it shows its pictures straight away,
 * and never waits for good. No address, nothing to wait for.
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
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<void>((done) => (timer = setTimeout(done, PICTURE_WAIT_MS)));
  return Promise.race([Promise.all(decoding).then(() => undefined), late]).finally(() => clearTimeout(timer));
}
