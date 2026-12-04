/** What deleting a comment takes away, in words. */
export function deleteQuestion(replies: number): string {
  if (replies === 0) return "It's gone for everyone, for good.";
  return `It's gone for everyone, for good, with its ${replies === 1 ? "reply" : `${replies} replies`}.`;
}
