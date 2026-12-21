import { cva } from "class-variance-authority";

/**
 * Image Component Variants
 *
 * CVA configuration for responsive images with aspect ratios.
 */
export const imageVariants = cva("", {
  variants: {
    /**
     * Aspect ratio (prevents layout shift)
     */
    aspectRatio: {
      square: "aspect-square", // 1:1
      video: "aspect-video", // 16:9
      portrait: "aspect-[3/4]", // 3:4
      ultrawide: "aspect-[21/9]", // 21:9
      "4/3": "aspect-[4/3]",
      "3/2": "aspect-[3/2]",
      "16/9": "aspect-[16/9]",
      "21/9": "aspect-[21/9]",
    },

    /**
     * Object fit (how image fills container)
     */
    fit: {
      cover: "object-cover",
      contain: "object-contain",
      fill: "object-fill",
      none: "object-none",
      "scale-down": "object-scale-down",
    },

    /**
     * Object position
     */
    position: {
      center: "object-center",
      top: "object-top",
      bottom: "object-bottom",
      left: "object-left",
      right: "object-right",
    },

    /**
     * Border radius
     */
    rounded: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      full: "rounded-full",
    },
  },
  defaultVariants: {
    fit: "cover",
    position: "center",
  },
});

/**
 * Image Container Variants (for aspect ratio wrapper)
 */
export const imageContainerVariants = cva("relative overflow-hidden", {
  variants: {
    aspectRatio: {
      square: "aspect-square",
      video: "aspect-video",
      portrait: "aspect-[3/4]",
      ultrawide: "aspect-[21/9]",
      "4/3": "aspect-[4/3]",
      "3/2": "aspect-[3/2]",
      "16/9": "aspect-[16/9]",
      "21/9": "aspect-[21/9]",
    },
    rounded: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      full: "rounded-full",
    },
  },
  defaultVariants: {},
});

/**
 * Skeleton Loader Variants
 */
export const skeletonVariants = cva(
  "absolute inset-0 bg-surface-secondary animate-pulse",
  {
    variants: {
      rounded: {
        none: "rounded-none",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {},
  },
);
