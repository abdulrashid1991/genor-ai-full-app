import { cn } from "@app/utils/cn";
import { gridVariants, gridItemVariants } from "./grid.variants";
import type { GridProps, GridItemProps } from "./grid.types";

/**
 * Grid Component
 *
 * CSS Grid layout primitive for creating responsive grid layouts.
 *
 * Features:
 * - CSS Grid layout with column/row configuration
 * - Responsive grid (1 col → 2 cols → 3 cols via `responsive` prop)
 * - Gap control (gap, gapX, gapY)
 * - Item alignment (alignItems, justifyItems)
 * - Auto-fit and auto-fill column modes
 * - Polymorphic rendering (div, section, ul, ol, etc.)
 * - Full Tailwind className override support
 * - Semantic token-based styling
 *
 * Responsive Patterns:
 * 1. Auto-responsive: Use `responsive` prop (1→2→3 cols)
 * 2. Custom breakpoints: className="grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
 * 3. Responsive gaps: className="gap-sm md:gap-md lg:gap-lg"
 * 4. Auto-fit/fill: cols="auto-fit" (flexible column count)
 *
 * @example
 * // Basic 3-column grid
 * <Grid cols={3} gap="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Grid>
 *
 * @example
 * // Responsive grid (1→2→3 columns)
 * <Grid responsive gap="md">
 *   <Card>Card 1</Card>
 *   <Card>Card 2</Card>
 *   <Card>Card 3</Card>
 * </Grid>
 *
 * @example
 * // Custom responsive breakpoints
 * <Grid cols={2} gap="md" className="md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
 *   {items.map(item => <Card key={item.id}>{item.title}</Card>)}
 * </Grid>
 *
 * @example
 * // Auto-fit columns (flexible, fills available space)
 * <Grid cols="auto-fit" gap="md" className="[grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
 *   <Card>Flexible Card</Card>
 * </Grid>
 *
 * @example
 * // Grid with alignment
 * <Grid cols={3} gap="lg" alignItems="center" justifyItems="center">
 *   <Icon />
 *   <Icon />
 *   <Icon />
 * </Grid>
 *
 * @example
 * // Different horizontal and vertical gaps
 * <Grid cols={4} gapX="sm" gapY="lg">
 *   <div>Tight horizontal, loose vertical</div>
 * </Grid>
 *
 * @example
 * // Semantic HTML list
 * <Grid as="ul" cols={2} gap="md">
 *   <li>List item 1</li>
 *   <li>List item 2</li>
 * </Grid>
 *
 * @example
 * // Complex responsive with custom gaps
 * <Grid
 *   cols={1}
 *   gap="sm"
 *   className="md:grid-cols-2 md:gap-md lg:grid-cols-3 lg:gap-lg xl:grid-cols-4"
 * >
 *   <ProductCard />
 * </Grid>
 */
export function Grid({
  cols,
  rows,
  alignItems,
  justifyItems,
  responsive,
  fullWidth,
  as: Component = "div",
  className,
  children,
  ...props
}: GridProps) {
  return (
    <Component
      className={cn(
        gridVariants({
          cols,
          rows,
          alignItems,
          justifyItems,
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

/**
 * GridItem Component
 *
 * Advanced grid item with spanning and positioning capabilities.
 * Use when you need precise control over grid item placement.
 *
 * Features:
 * - Column/row spanning (e.g., colSpan={2})
 * - Precise positioning (colStart, colEnd, rowStart, rowEnd)
 * - Polymorphic rendering
 * - Full Tailwind className override
 *
 * @example
 * // Span 2 columns
 * <Grid cols={3} gap="md">
 *   <GridItem colSpan={2}>Wide item</GridItem>
 *   <div>Normal item</div>
 * </Grid>
 *
 * @example
 * // Featured item spanning 2 columns and 2 rows
 * <Grid cols={4} rows={3} gap="md">
 *   <GridItem colSpan={2} rowSpan={2}>
 *     <FeaturedCard />
 *   </GridItem>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Grid>
 *
 * @example
 * // Precise positioning
 * <Grid cols={3} rows={3} gap="md">
 *   <GridItem colStart={2} colEnd={4} rowStart={1} rowEnd={3}>
 *     Positioned from col 2-4, row 1-3
 *   </GridItem>
 * </Grid>
 *
 * @example
 * // Full width item in grid
 * <Grid cols={3} gap="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 *   <GridItem colSpan="full">
 *     Full width item
 *   </GridItem>
 *   <div>Item 4</div>
 * </Grid>
 *
 * @example
 * // Responsive span
 * <Grid cols={2} gap="md" className="md:grid-cols-4">
 *   <GridItem colSpan={2} className="md:col-span-3">
 *     Responsive spanning
 *   </GridItem>
 * </Grid>
 */
export function GridItem({
  colSpan,
  rowSpan,
  colStart,
  colEnd,
  rowStart,
  rowEnd,
  as: Component = "div",
  className,
  children,
  ...props
}: GridItemProps) {
  return (
    <Component
      className={cn(
        gridItemVariants({
          colSpan,
          rowSpan,
          colStart,
          colEnd,
          rowStart,
          rowEnd,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
