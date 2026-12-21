import { cn } from "@app/utils/cn";
import { dividerVariants, dividerLabelVariants } from "./divider.variants";
import type { DividerProps } from "./divider.types";

/**
 * Divider Component
 *
 * Visual separator line for content sections with optional label.
 *
 * Features:
 * - Horizontal and vertical orientations
 * - Color variants using semantic tokens
 * - Thickness variants
 * - Spacing control
 * - Optional centered label
 * - Polymorphic rendering (hr or div)
 * - Full Tailwind className override support
 *
 * Use Cases:
 * - Separating content sections
 * - Visual breaks in lists
 * - Sidebar separators (vertical)
 * - Section headers with label
 * - Card content divisions
 *
 * @example
 * // Basic horizontal divider
 * <Divider />
 *
 * @example
 * // Vertical divider (in flex container)
 * <Row gap="md">
 *   <div>Left content</div>
 *   <Divider orientation="vertical" />
 *   <div>Right content</div>
 * </Row>
 *
 * @example
 * // Divider with label
 * <Divider label="OR" />
 *
 * @example
 * // Custom label content
 * <Divider>
 *   <Text variant="caption" color="secondary">Continue with</Text>
 * </Divider>
 *
 * @example
 * // Accent color divider
 * <Divider variant="accent" thickness="thick" />
 *
 * @example
 * // Muted divider with minimal spacing
 * <Divider variant="muted" spacing="sm" />
 *
 * @example
 * // Thick divider for strong separation
 * <Divider thickness="thick" spacing="xl" />
 *
 * @example
 * // Vertical divider in navigation
 * <Row gap="md" align="center">
 *   <Link href="/home">Home</Link>
 *   <Divider orientation="vertical" className="h-6" />
 *   <Link href="/about">About</Link>
 *   <Divider orientation="vertical" className="h-6" />
 *   <Link href="/contact">Contact</Link>
 * </Row>
 *
 * @example
 * // Divider in cards
 * <Stack gap="md" className="bg-card p-6 rounded-md">
 *   <Text variant="h5">Card Header</Text>
 *   <Divider spacing="none" />
 *   <Text>Card content here</Text>
 * </Stack>
 */
export function Divider({
  orientation = "horizontal",
  variant,
  thickness,
  label,
  as,
  className,
  children,
  ...props
}: DividerProps) {
  // Auto-select element based on orientation if not specified
  const Component = as ?? (orientation === "horizontal" ? "hr" : "div");

  // If label or children provided, render label variant
  if (label || children) {
    return (
      <div className={cn(dividerLabelVariants(), className)} role="separator" {...props}>
        <span
          className={cn(
            "absolute left-0 w-full border-b",
            variant === "default" && "border-border",
            variant === "muted" && "border-border/50",
            variant === "strong" && "border-content-secondary",
            variant === "accent" && "border-accent",
            thickness === "thin" && "border-[0.5px]",
            thickness === "default" && "border-[1px]",
            thickness === "thick" && "border-2",
          )}
          aria-hidden="true"
        />
        <span className="relative px-4 bg-surface text-content-secondary">{children || label}</span>
      </div>
    );
  }

  // Regular divider (no label)
  return (
    <Component
      className={cn(
        dividerVariants({
          orientation,
          variant,
          thickness,
        }),
        className,
      )}
      role="separator"
      aria-orientation={orientation}
      {...props}
    />
  );
}
