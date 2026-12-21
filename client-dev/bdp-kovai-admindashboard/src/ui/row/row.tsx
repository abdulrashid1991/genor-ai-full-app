import { cn } from "@app/utils/cn";
import { rowVariants } from "./row.variants";
import type { RowProps } from "./row.types";

/**
 * Row Component
 *
 * Horizontal flexbox layout primitive for arranging items in a row.
 *
 * Features:
 * - Horizontal flex layout (flex-row)
 * - Responsive support (stacks on mobile via `responsive` prop)
 * - Alignment and justify variants
 * - Polymorphic rendering (div, section, header, etc.)
 * - Full Tailwind className override support
 * - Semantic token-based styling
 *
 * Responsive Patterns:
 * 1. Auto-responsive (common case): Use `responsive` prop
 * 2. Custom breakpoints: Use className with Tailwind responsive prefixes
 * 3. Responsive gaps: className="gap-2 md:gap-4 lg:gap-6"
 * 4. Responsive alignment: className="items-start md:items-center"
 *
 * @example
 * // Basic horizontal layout
 * <Row align="center" className="gap-4">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Row>
 *
 * @example
 * // Responsive (stacks on mobile)
 * <Row responsive className="gap-4">
 *   <div>Stacks on mobile, row on desktop</div>
 * </Row>
 *
 * @example
 * // Custom responsive breakpoint
 * <Row className="flex-col lg:flex-row gap-2 lg:gap-6">
 *   <div>Horizontal only on large screens</div>
 * </Row>
 *
 * @example
 * // Responsive gap
 * <Row className="gap-2 md:gap-4 lg:gap-8">
 *   <div>Growing gaps</div>
 * </Row>
 *
 * @example
 * // Space between with wrap
 * <Row justify="between" wrap className="gap-4">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Row>
 *
 * @example
 * // Semantic HTML element
 * <Row as="header" justify="between" align="center" className="gap-6">
 *   <Logo />
 *   <Navigation />
 * </Row>
 *
 * @example
 * // Full width with custom responsive alignment
 * <Row
 *   fullWidth
 *   className="gap-4 items-start md:items-center lg:items-end"
 * >
 *   <div>Advanced responsive</div>
 * </Row>
 */
export function Row({
  align,
  justify,
  wrap,
  responsive,
  fullWidth,
  as: Component = "div",
  className,
  children,
  ...props
}: RowProps) {
  return (
    <Component
      className={cn(
        rowVariants({
          align,
          justify,
          wrap,
          responsive,
          fullWidth,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
