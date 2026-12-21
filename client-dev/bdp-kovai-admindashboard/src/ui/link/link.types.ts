import type { AnchorHTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { linkVariants } from "./link.variants";

/**
 * Link Component Props
 *
 * Navigation link component with React Router integration.
 */
export interface LinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    VariantProps<typeof linkVariants> {
  /**
   * Navigation path (internal or external URL)
   * @required
   */
  href: string;

  /**
   * Visual variant
   * @default "default"
   */
  variant?: "default" | "accent" | "muted" | "inverse" | "unstyled";

  /**
   * Underline style
   * @default "hover"
   */
  underline?: "none" | "hover" | "always";

  /**
   * Font weight
   * @default undefined
   */
  weight?: "normal" | "medium" | "semibold" | "bold";

  /**
   * Show external link icon
   * @default false (auto-detected for external URLs)
   */
  external?: boolean;

  /**
   * Open in new tab
   * @default false (auto true for external URLs)
   */
  newTab?: boolean;

  /**
   * Active state (current page)
   * @default false
   */
  active?: boolean;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Children content
   */
  children?: React.ReactNode;
}
