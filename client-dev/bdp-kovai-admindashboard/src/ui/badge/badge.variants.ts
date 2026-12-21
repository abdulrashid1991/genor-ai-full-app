import { cva } from "class-variance-authority";

/**
 * Badge Component Variants
 *
 * CVA configuration for status badges and labels.
 */
export const badgeVariants = cva("inline-flex items-center gap-1 font-medium transition-colors", {
  variants: {
    /**
     * Color variants (semantic tokens)
     */
    variant: {
      default: "bg-surface-secondary text-content border border-border",
      primary: "bg-brand text-content-inverse border border-brand",
      secondary: "bg-surface-elevated text-content border border-border",
      accent: "bg-accent text-content-inverse border border-accent",
      success: "bg-success text-content-inverse border border-success",
      warning: "bg-warning text-content border border-warning",
      error: "bg-error text-content-inverse border border-error",
      destructive: "bg-error text-content-inverse border border-error",
      muted: "bg-surface-soft text-content-secondary border border-transparent",
      outline: "bg-transparent text-content border border-border",
    },

    /**
     * Size variants
     */
    size: {
      sm: "text-xs px-2 py-0.5",
      md: "text-sm px-2.5 py-1",
      lg: "text-base px-3 py-1.5",
    },

    /**
     * Shape variants
     */
    shape: {
      rounded: "rounded",
      pill: "rounded-full",
      square: "rounded-none",
    },

    /**
     * Interactive (clickable) state
     */
    interactive: {
      true: "cursor-pointer",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
    shape: "rounded",
    interactive: false,
  },
  compoundVariants: [
    // Interactive hover states
    {
      variant: "default",
      interactive: true,
      className: "hover:bg-surface-tertiary",
    },
    {
      variant: "accent",
      interactive: true,
      className: "hover:bg-accent-dark",
    },
    {
      variant: "success",
      interactive: true,
      className: "hover:bg-success-dark",
    },
    {
      variant: "warning",
      interactive: true,
      className: "hover:bg-warning-dark",
    },
    {
      variant: "error",
      interactive: true,
      className: "hover:bg-error-dark",
    },
    {
      variant: "muted",
      interactive: true,
      className: "hover:bg-surface-secondary",
    },
    {
      variant: "outline",
      interactive: true,
      className: "hover:bg-surface-secondary",
    },
  ],
});

/**
 * Badge Icon Size Mapping
 */
export const badgeIconSizeMap = {
  sm: "w-3 h-3",
  md: "w-3.5 h-3.5",
  lg: "w-4 h-4",
} as const;

/**
 * Badge Dot Size Mapping
 */
export const badgeDotSizeMap = {
  sm: "w-1.5 h-1.5",
  md: "w-2 h-2",
  lg: "w-2.5 h-2.5",
} as const;
