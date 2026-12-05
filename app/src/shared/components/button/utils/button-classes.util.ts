import type { ButtonLinkProps, ButtonLook, ButtonProps } from "../types/button.types";

/** The classes for a look, a size and a pill's round ends, and the place's own class if any. */
export function buttonClasses(
  styles: Readonly<Record<string, string>>,
  { variant = "primary", size = "md", pill }: ButtonLook,
  className?: string,
): string {
  return [styles.button, styles[variant], styles[size], pill && styles.pill, className].filter(Boolean).join(" ");
}

/** A button that goes somewhere is a link. */
export function isButtonLink(props: ButtonProps): props is ButtonLinkProps {
  return props.to !== undefined || props.href !== undefined;
}
