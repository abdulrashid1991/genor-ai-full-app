import { cn } from "@app/utils/cn";
import { containerVariants } from "./container.variants";
import type { ContainerProps } from "./container.types";

/**
 * Container Component
 *
 * Max-width content wrapper with responsive padding and automatic centering.
 * Essential primitive for constraining content width and providing consistent
 * horizontal spacing across different viewport sizes.
 *
 * Features:
 * - Multiple max-width sizes (sm → 2xl)
 * - Responsive horizontal padding
 * - Automatic horizontal centering
 * - Polymorphic rendering (div, section, main, etc.)
 * - Full Tailwind className override support
 * - Semantic token-based styling
 *
 * Use Cases:
 * - Page content wrapper
 * - Section content constraint
 * - Centered layouts
 * - Responsive content padding
 *
 * @example
 * // Basic usage (default lg container with custom padding)
 * <Container className="px-6">
 *   <Text variant="h1">Welcome</Text>
 *   <Text>Your content here</Text>
 * </Container>
 *
 * @example
 * // Extra large container with responsive padding
 * <Container size="xl" className="px-4 md:px-8">
 *   <Grid cols={4}>
 *     <Card>Card 1</Card>
 *   </Grid>
 * </Container>
 *
 * @example
 * // No padding (custom spacing)
 * <Container className="py-12">
 *   <Stack>
 *     <Heading>Custom Spacing</Heading>
 *   </Stack>
 * </Container>
 *
 * @example
 * // Semantic HTML element with responsive padding
 * <Container as="main" size="lg" className="px-4 md:px-6 lg:px-8">
 *   <article>Main content</article>
 * </Container>
 *
 * @example
 * // Not centered (left-aligned)
 * <Container center={false}>
 *   <Text>Left-aligned content</Text>
 * </Container>
 *
 * @example
 * // Nested in Section
 * <Section background="soft" py="xl">
 *   <Container size="lg" className="px-6">
 *     <Text variant="h2">Section Content</Text>
 *   </Container>
 * </Section>
 *
 * @example
 * // Responsive size override
 * <Container size="md" className="lg:max-w-screen-xl">
 *   <Text>Custom responsive max-width</Text>
 * </Container>
 *
 * @example
 * // Full width with custom padding
 * <Container size="full" className="px-8 md:px-12">
 *   <Stack>
 *     <Text>Full-width with padding</Text>
 *   </Stack>
 * </Container>
 */
export function Container({
  size,
  center,
  as: Component = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        containerVariants({
          size,
          center,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
