import { cn } from "@app/utils/cn";
import { badgeVariants, badgeIconSizeMap, badgeDotSizeMap } from "./badge.variants";
import type { BadgeProps } from "./badge.types";

/**
 * Badge Component
 *
 * Small label for status indicators, categories, tags, and counts.
 *
 * Features:
 * - Multiple color variants (semantic tokens)
 * - Size variants (sm, md, lg)
 * - Shape variants (rounded, pill, square)
 * - Optional icon support (Lucide icons)
 * - Optional dot indicator
 * - Interactive mode (hover states for clickable badges)
 * - Polymorphic rendering (span or div)
 * - Full Tailwind className override support
 *
 * Use Cases:
 * - Status indicators (active, pending, completed)
 * - Category tags
 * - Notification counts
 * - User roles
 * - Feature flags
 * - Labels and chips
 *
 * @example
 * // Basic badge
 * <Badge>New</Badge>
 *
 * @example
 * // Status badges
 * <Badge variant="success">Active</Badge>
 * <Badge variant="warning">Pending</Badge>
 * <Badge variant="error">Error</Badge>
 *
 * @example
 * // With icon
 * <Badge icon={Check} variant="success">Verified</Badge>
 *
 * @example
 * // With dot indicator
 * <Badge dot variant="success">Online</Badge>
 *
 * @example
 * // Pill shape
 * <Badge shape="pill" variant="accent">Pro</Badge>
 *
 * @example
 * // Different sizes
 * <Badge size="sm">Small</Badge>
 * <Badge size="md">Medium</Badge>
 * <Badge size="lg">Large</Badge>
 *
 * @example
 * // Interactive (clickable)
 * <Badge interactive onClick={handleClick}>
 *   Click me
 * </Badge>
 *
 * @example
 * // Notification count
 * <Badge variant="error" shape="pill" size="sm">
 *   3
 * </Badge>
 *
 * @example
 * // Outline variant
 * <Badge variant="outline">Draft</Badge>
 *
 * @example
 * // Custom styling
 * <Badge className="uppercase tracking-wide">
 *   Custom
 * </Badge>
 */
export function Badge({
  variant,
  size = "md",
  shape,
  icon: Icon,
  iconPosition = "left",
  dot,
  interactive,
  as: Component = "span",
  className,
  children,
  ...props
}: BadgeProps) {
  const iconSize = badgeIconSizeMap[size];
  const dotSize = badgeDotSizeMap[size];

  return (
    <Component
      className={cn(
        badgeVariants({
          variant,
          size,
          shape,
          interactive,
        }),
        className,
      )}
      {...props}
    >
      {/* Dot indicator (left side) */}
      {dot && <span className={cn("rounded-full bg-current", dotSize)} />}

      {/* Icon (left side) */}
      {Icon && iconPosition === "left" && <Icon className={iconSize} />}

      {/* Content */}
      {children}

      {/* Icon (right side) */}
      {Icon && iconPosition === "right" && <Icon className={iconSize} />}
    </Component>
  );
}
