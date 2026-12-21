import { cn } from "@app/utils/cn";
import { stackVariants } from "./stack.variants";
import type { StackProps } from "./stack.types";

/**
 * Stack Component
 *
 * Vertical flexbox layout primitive for arranging items in a column.
 *
 * Features:
 * - Vertical flex layout (flex-col)
 * - Responsive support (horizontal on desktop via `responsive` prop)
 * - Alignment and justify variants
 * - Polymorphic rendering (div, section, ul, ol, etc.)
 * - Full Tailwind className override support
 * - Semantic token-based styling
 *
 * Responsive Patterns:
 * 1. Auto-responsive: Use `responsive` prop (vertical → horizontal)
 * 2. Custom breakpoints: Use className with Tailwind responsive prefixes
 * 3. Responsive gaps: className="gap-2 md:gap-4 lg:gap-6"
 * 4. Responsive alignment: className="items-start md:items-center"
 *
 * @example
 * // Basic vertical layout
 * <Stack className="gap-4">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Stack>
 *
 * @example
 * // Centered content
 * <Stack align="center" justify="center" fullHeight className="gap-6">
 *   <Heading>Welcome</Heading>
 *   <Text>Centered vertically and horizontally</Text>
 * </Stack>
 *
 * @example
 * // Responsive (horizontal on desktop)
 * <Stack responsive className="gap-4">
 *   <NavItem>Home</NavItem>
 *   <NavItem>About</NavItem>
 *   <NavItem>Contact</NavItem>
 * </Stack>
 *
 * @example
 * // Custom responsive gap
 * <Stack className="gap-2 md:gap-4 lg:gap-8">
 *   <Card>Card 1</Card>
 *   <Card>Card 2</Card>
 * </Stack>
 *
 * @example
 * // Space between with full height
 * <Stack justify="between" fullHeight className="gap-4">
 *   <Header />
 *   <MainContent />
 *   <Footer />
 * </Stack>
 *
 * @example
 * // Semantic HTML list
 * <Stack as="ul" className="gap-2">
 *   <li>List item 1</li>
 *   <li>List item 2</li>
 *   <li>List item 3</li>
 * </Stack>
 *
 * @example
 * // Full control with className override
 * <Stack
 *   className="gap-4 items-start md:items-center lg:flex-row lg:justify-between"
 * >
 *   <div>Complex responsive layout</div>
 * </Stack>
 */
export function Stack({
  align,
  justify,
  responsive,
  fullWidth,
  fullHeight,
  as: Component = "div",
  className,
  children,
  ...props
}: StackProps) {
  return (
    <Component
      className={cn(
        stackVariants({
          align,
          justify,
          responsive,
          fullWidth,
          fullHeight,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
