import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { buttonVariants } from "./button.variants";
import type { IconComponent } from "../icon";

/**
 * Base button props (shared between button and anchor)
 */
interface BaseButtonProps extends VariantProps<typeof buttonVariants> {
  /**
   * Button content
   */
  children?: React.ReactNode;

  /**
   * Single icon (defaults to left position)
   */
  icon?: IconComponent;

  /**
   * Icon position when using single icon
   * @default "left"
   */
  iconPosition?: "left" | "right";

  /**
   * Icon only mode (no text, square button)
   */
  iconOnly?: boolean;

  /**
   * Left icon (for dual icon buttons)
   */
  iconLeft?: IconComponent;

  /**
   * Right icon (for dual icon buttons)
   */
  iconRight?: IconComponent;

  /**
   * Loading state
   */
  loading?: boolean;

  /**
   * Loading text override (shown when loading=true)
   */
  loadingText?: string;

  /**
   * Active state (visual highlight)
   */
  active?: boolean;

  /**
   * Wireframe placeholder mode
   */
  wireframe?: boolean;

  /**
   * Internal navigation path (uses react-router)
   */
  href?: string;

  /**
   * Render as anchor tag
   */
  as?: "button" | "a";

  /**
   * Debounce delay for onClick (ms)
   * @default 100
   */
  delay?: number;

  /**
   * Full width button
   */
  fullWidth?: boolean;

  /**
   * Rounded/pill shape
   */
  rounded?: boolean;

  /**
   * Disabled state (button only)
   */
  disabled?: boolean;

  /**
   * Custom className (overrides all variants)
   *
   * Uses twMerge to properly handle Tailwind class conflicts.
   * Later classes override earlier ones.
   *
   * @example
   * // Override size
   * <Button size="md" className="h-16 px-8">Custom Size</Button>
   *
   * @example
   * // Override colors
   * <Button variant="primary" className="bg-purple-500 hover:bg-purple-600">
   *   Purple Button
   * </Button>
   *
   * @example
   * // Responsive sizing
   * <Button className="h-8 md:h-10 lg:h-12">Responsive</Button>
   */
  className?: string;

  /**
   * Custom className for icon elements only
   *
   * @example
   * <Button icon={Plus} iconClassName="h-6 w-6">Large Icon</Button>
   */
  iconClassName?: string;
}

/**
 * Button element props (default)
 */
export interface ButtonElementProps
  extends BaseButtonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> {
  as?: "button";
}

/**
 * Anchor element props (when as="a")
 */
export interface AnchorElementProps
  extends BaseButtonProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> {
  as: "a";
  href: string;
}

/**
 * Button component props (polymorphic)
 *
 * Can be rendered as either button or anchor element
 */
export type ButtonProps = ButtonElementProps | AnchorElementProps;
