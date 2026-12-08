/** Which card: Sign in, or Create your account. Both go through Google; only the words differ. */
export type SignInKind = "sign-in" | "create-account";

export type SignInPageProps = { kind: SignInKind };

/** A card's words, and the link to the other card. */
export type SignInWords = {
  title: string;
  lede: string;
  other: { question: string; link: string; to: string };
};
