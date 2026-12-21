import { cn } from "@app/utils/cn";
import { textVariants } from "./text.variants";
import type { TextProps, TextElement } from "./text.types";

/**
 * Text Component
 *
 * Flexible typography component with semantic tokens and full override support.
 *
 * Features:
 * - Typography scale based on 1.25 ratio (display, h1-h6, body, small, caption)
 * - Semantic color tokens from design system
 * - Font families (Space Grotesk, Space Mono)
 * - Font weight overrides
 * - Text alignment, decoration, transform
 * - Truncation (single line ellipsis)
 * - Line clamp (multi-line truncate)
 * - Polymorphic (renders as appropriate HTML element)
 * - 100% overridable via className
 *
 * @example
 * // Basic usage
 * <Text variant="h1">Heading</Text>
 *
 * @example
 * // With color
 * <Text variant="body" color="muted">Muted text</Text>
 *
 * @example
 * // Custom size override
 * <Text variant="body" className="text-3xl">Custom Large</Text>
 *
 * @example
 * // Truncation
 * <Text truncate>Long text will be truncated...</Text>
 *
 * @example
 * // Line clamp (multi-line)
 * <Text lineClamp={2}>Long text will be clamped to 2 lines...</Text>
 *
 * @example
 * // Responsive sizing
 * <Text className="text-sm md:text-base lg:text-lg">Responsive</Text>
 *
 * @example
 * // Gradient text
 * <Text className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
 *   Gradient Text
 * </Text>
 */
export function Text({
  children,
  variant = "body",
  color,
  font,
  weight,
  align,
  decoration,
  transform,
  whitespace,
  truncate = false,
  lineClamp,
  breakWord = false,
  as,
  className,
  ...props
}: TextProps) {
  // Determine HTML element based on variant or explicit 'as' prop
  const Element = as ?? getDefaultElement(variant);

  return (
    <Element
      className={cn(
        textVariants({
          variant,
          color,
          font,
          weight,
          align,
          decoration,
          transform,
          whitespace,
          truncate,
          breakWord,
        }),
        // Line clamp (multi-line truncate)
        lineClamp && `line-clamp-${lineClamp}`,
        className, // User className LAST = highest priority for overrides
      )}
      {...props}
    >
      {children}
    </Element>
  );
}

/**
 * Map typography variants to default HTML elements
 */
function getDefaultElement(variant: TextProps["variant"]): TextElement {
  if (!variant) return "p";

  const variantElementMap: Record<string, TextElement> = {
    display: "h1",
    h1: "h1",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    h5: "h5",
    h6: "h6",
    body: "p",
    bodyLarge: "p",
    bodySmall: "p",
    small: "small",
    caption: "span",
  };

  return variantElementMap[variant] || "p";
}
