import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { sectionVariants } from "./section.variants";

/**
 * Valid HTML elements for polymorphic Section rendering
 */
export type SectionElement = "section" | "div" | "article" | "main" | "aside" | "header" | "footer" | "nav";

/**
 * Section Component Props
 *
 * Full-width section wrapper with background colors and vertical spacing.
 */
export interface SectionProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  /**
   * Background color variant (semantic tokens)
   * @default "base"
   */
  background?:
    | "base"
    | "surface"
    | "secondary"
    | "tertiary"
    | "soft"
    | "dark"
    | "darker"
    | "brand"
    | "accent"
    | "card"
    | "transparent";

  /**
   * Vertical padding (top and bottom)
   * @default "lg"
   */
  py?: "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

  /**
   * Top padding only (overrides py for top)
   * @default undefined
   */
  pt?: "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

  /**
   * Bottom padding only (overrides py for bottom)
   * @default undefined
   */
  pb?: "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

  /**
   * Full width (100vw, breaks out of container)
   * @default true
   */
  fullWidth?: boolean;

  /**
   * HTML element to render
   * @default "section"
   */
  as?: SectionElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}
