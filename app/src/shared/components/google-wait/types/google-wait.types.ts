export type GoogleWaitProps = {
  /** Show Google's window: brings it to the front. */
  onShow: () => void;
  /** Cancel: closes the window and puts the page back. */
  onCancel: () => void;
};
