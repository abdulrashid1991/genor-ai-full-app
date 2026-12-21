import { cn } from "@app/utils/cn";
import { sectionVariants } from "./section.variants";
import type { SectionProps } from "./section.types";

/**
 * Section Component
 *
 * Full-width section wrapper with semantic backgrounds and vertical spacing.
 * Typically contains a Container component for content constraint.
 *
 * Features:
 * - Full-width by default
 * - Semantic background colors (with auto text color adjustment)
 * - Vertical spacing system (py, pt, pb)
 * - Polymorphic rendering (section, div, header, footer, etc.)
 * - Full Tailwind className override support
 * - Works seamlessly with Container component
 *
 * Use Cases:
 * - Page sections with different backgrounds
 * - Hero sections
 * - Content blocks
 * - Header/Footer areas
 * - Visual separation between content areas
 *
 * Pattern: Section → Container → Content
 *
 * @example
 * // Basic section with container
 * <Section background="soft" py="xl">
 *   <Container>
 *     <Text variant="h2">Section Title</Text>
 *     <Text>Section content</Text>
 *   </Container>
 * </Section>
 *
 * @example
 * // Hero section with brand background
 * <Section background="brand" py="3xl">
 *   <Container size="lg">
 *     <Stack gap="lg" align="center">
 *       <Text variant="display" color="inverse">
 *         Welcome to Our Platform
 *       </Text>
 *       <Text variant="bodyLarge" color="inverse">
 *         Build amazing things
 *       </Text>
 *       <Button variant="accent">Get Started</Button>
 *     </Stack>
 *   </Container>
 * </Section>
 *
 * @example
 * // Multiple sections with different backgrounds
 * <>
 *   <Section background="base" py="xl">
 *     <Container><Content1 /></Container>
 *   </Section>
 *   <Section background="soft" py="xl">
 *     <Container><Content2 /></Container>
 *   </Section>
 *   <Section background="dark" py="xl">
 *     <Container><Content3 /></Container>
 *   </Section>
 * </>
 *
 * @example
 * // Different top and bottom padding
 * <Section background="secondary" pt="3xl" pb="md">
 *   <Container>
 *     <Text>More space on top</Text>
 *   </Container>
 * </Section>
 *
 * @example
 * // Semantic HTML elements
 * <Section as="header" background="brand" py="md">
 *   <Container>
 *     <Row justify="between" align="center">
 *       <Logo />
 *       <Navigation />
 *     </Row>
 *   </Container>
 * </Section>
 *
 * @example
 * // Full-bleed section without container
 * <Section background="accent" py="lg">
 *   <Grid cols={3} gap="md" className="px-6">
 *     <Card>No container, full width grid</Card>
 *   </Grid>
 * </Section>
 *
 * @example
 * // Responsive vertical spacing
 * <Section 
 *   background="soft" 
 *   py="md" 
 *   className="md:py-20 lg:py-32"
 * >
 *   <Container>
 *     <Text>Responsive spacing</Text>
 *   </Container>
 * </Section>
 *
 * @example
 * // No padding (custom spacing control)
 * <Section background="dark" py="none" className="py-24">
 *   <Container>
 *     <Text color="inverse">Custom spacing</Text>
 *   </Container>
 * </Section>
 *
 * @example
 * // Transparent section (for overlays)
 * <Section background="transparent" py="xl">
 *   <Container>
 *     <Stack gap="lg">
 *       <Text>Transparent background</Text>
 *     </Stack>
 *   </Container>
 * </Section>
 */
export function Section({
  background,
  py,
  pt,
  pb,
  fullWidth,
  as: Component = "section",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <Component
      className={cn(
        sectionVariants({
          background,
          py,
          pt,
          pb,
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
