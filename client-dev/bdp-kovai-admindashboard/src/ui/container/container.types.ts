import type { HTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { containerVariants } from "./container.variants";

/**
 * Valid HTML elements for polymorphic Container rendering
 */
export type ContainerElement =
  | "div"
  | "section"
  | "article"
  | "main"
  | "aside"
  | "header"
  | "footer";

/**
 * Container Component Props
 *
 * Max-width content wrapper with responsive padding and centering.
 * Use className with Tailwind utilities for padding (e.g., className="px-6 md:px-8")
 */
export interface ContainerProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof containerVariants> {
  /**
   * Center the container horizontally
   * @default true
   */
  center?: boolean;

  /**
   * HTML element to render
   * @default "div"
   */
  as?: ContainerElement;

  /**
   * Children elements
   */
  children?: React.ReactNode;
}
