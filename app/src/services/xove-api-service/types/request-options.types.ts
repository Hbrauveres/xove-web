/** How one request is sent: given up on through a signal. */
export interface RequestOptions {
  signal?: AbortSignal | undefined;
}
