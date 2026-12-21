import { cva } from "class-variance-authority";

/**
 * Divider Component Variants
 *
 * CVA configuration for horizontal and vertical dividers.
 */
export const dividerVariants = cva("", {
  variants: {
    /**
     * Orientation
     */
    orientation: {
      horizontal: "w-full border-b",
      vertical: "h-full border-r",
    },

    /**
     * Color variants (semantic tokens)
     */
    variant: {
      default: "border-border",
      muted: "border-border/50",
      strong: "border-content-secondary",
      accent: "border-accent",
    },

    /**
     * Line thickness
     */
    thickness: {
      thin: "border-[0.5px]",
      default: "border-[1px]",
      thick: "border-2",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
    variant: "default",
    thickness: "default",
  },
});

/**
 * Divider Label Container Variants
 */
export const dividerLabelVariants = cva(
  "relative flex items-center justify-center text-content-secondary text-sm",
);
