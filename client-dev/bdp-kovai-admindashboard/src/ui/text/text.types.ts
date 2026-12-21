import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { textVariants } from "./text.variants";

/**
 * HTML elements that can be rendered as text
 */
export type TextElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "span"
  | "label"
  | "div"
  | "small"
  | "strong"
  | "em";

/**
 * Text component props
 */
export interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">, VariantProps<typeof textVariants> {
  /**
   * Text content
   */
  children: React.ReactNode;

  /**
   * HTML element to render as
   * If not provided, defaults based on variant
   */
  as?: TextElement;

  /**
   * Truncate text with ellipsis (single line)
   */
  truncate?: boolean;

  /**
   * Clamp text to multiple lines
   * @example
   * <Text lineClamp={2}>Long text...</Text>
   */
  lineClamp?: 1 | 2 | 3 | 4 | 5 | 6;

  /**
   * Break long words
   */
  breakWord?: boolean;

  /**
   * Custom className (overrides all variants)
   *
   * Uses twMerge to properly handle Tailwind class conflicts
   *
   * @example
   * // Override size
   * <Text variant="body" className="text-3xl">Large</Text>
   *
   * @example
   * // Responsive sizing
   * <Text className="text-sm md:text-base lg:text-lg">Responsive</Text>
   *
   * @example
   * // Custom colors
   * <Text className="text-purple-600">Purple</Text>
   *
   * @example
   * // Gradient text
   * <Text className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
   *   Gradient
   * </Text>
   */
  className?: string;
}
