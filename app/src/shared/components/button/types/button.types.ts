import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

/**
 * - primary: the one main action on a page
 * - danger: an action that removes something
 * - ghost: a second action beside the main one
 * - quiet: words alone, muted, underlined when pointed at ("Use another account", "Back to the room")
 * - light: white with dark words, a soft red ring when pointed at (an editor's Save)
 * - soft: a rounded square of light fill with white words, on a banner, a card or the header (+ Add an account)
 * - entry: the entry pages' answer, light and as wide as its card (Continue on Is this you? and Set up your profile)
 */
export type ButtonVariant = "primary" | "danger" | "ghost" | "quiet" | "light" | "soft" | "entry";

export interface ButtonLook {
  variant?: ButtonVariant | undefined;
  size?: "sm" | "md" | undefined;
  /** Round ends, as the buttons of a card with a cover (the banner editor's foot). */
  pill?: boolean | undefined;
}

/** A button: it does something here. */
type ButtonActionProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonLook & { to?: never; href?: never };

/** A link with the button's look: `to` a page in the app, or `href` out of it. */
export type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  ButtonLook &
  ({ to: string; href?: never } | { href: string; to?: never });

export type ButtonProps = ButtonActionProps | ButtonLinkProps;
