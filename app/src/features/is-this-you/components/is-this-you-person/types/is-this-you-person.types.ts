export type IsThisYouPersonProps = {
  name: string;
  /** Their code, as the API keeps it. */
  code: string;
  /** Their picture's address, or null: then their initials. */
  picture: string | null;
};
