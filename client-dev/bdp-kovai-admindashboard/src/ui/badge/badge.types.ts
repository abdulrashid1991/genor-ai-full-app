import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { badgeVariants } from "./badge.variants";
import type { LucideIcon } from "lucide-react";

/**
 * Valid HTML elements for polymorphic Badge rendering
 */
export type BadgeElement = "span" | "div";

/**
 * Badge Component Props
 *
 * Small label for status, categories, and counts.
 */
export interface BadgeProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof badgeVariants> {
  /**
   * Color variant (semantic tokens)
   * @default "default"
   */
  variant?:
    | "default"
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "warning"
    | "error"
    | "destructive"
    | "muted"
    | "outline";

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Shape variant
   * @default "rounded"
   */
  shape?: "rounded" | "pill" | "square";

  /**
   * Optional icon (Lucide icon component)
   */
  icon?: LucideIcon;

  /**
   * Icon position
   * @default "left"
   */
  iconPosition?: "left" | "right";

  /**
   * Dot indicator (shows colored dot instead of icon)
   * @default false
   */
  dot?: boolean;

  /**
   * Clickable badge (adds hover states)
   * @default false
   */
  interactive?: boolean;

  /**
   * HTML element to render
   * @default "span"
   */
  as?: BadgeElement;

  /**
   * Children content
   */
  children?: React.ReactNode;
}
