import { cva } from "class-variance-authority";

/**
 * Button component variants
 *
 * All styles use semantic design tokens from variables.css
 * All variants are fully overridable via className prop (twMerge handles conflicts)
 *
 * @example
 * // Use built-in size
 * <Button size="md">Default</Button>
 *
 * @example
 * // Override with custom size
 * <Button size="md" className="h-16 px-8">Taller</Button>
 *
 * @example
 * // Completely custom
 * <Button className="h-20 px-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600">
 *   Custom
 * </Button>
 */
export const buttonVariants = cva(
  // Base styles (minimal, easily overridable)
  [
    "inline-flex items-center justify-center",
    "font-medium transition-all duration-200",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
  ],
  {
    variants: {
      /**
       * Visual style variants
       * All use semantic color tokens from variables.css
       */
      variant: {
        /** Primary brand button */
        primary: ["bg-brand text-content-inverse", "border border-accent", "hover:opacity-90"],

        /** Accent/highlight button */
        accent: ["bg-accent text-content-inverse", "border border-accent", "hover:opacity-90"],

        /** Secondary outlined button */
        secondary: [
          "bg-surface-elevated text-content",
          "border border",
          "hover:bg-surface-overlay",
        ],

        /** Outline button (transparent) */
        outline: ["bg-transparent text-content", "border border", "hover:bg-surface-elevated"],

        /** Ghost button (no border) */
        ghost: ["bg-transparent text-content", "hover:bg-surface-elevated"],

        /** Text-only button */
        text: ["bg-transparent text-content", "hover:text-content-secondary"],

        /** Destructive/danger button */
        destructive: ["bg-error text-content-inverse", "border border-error", "hover:opacity-90"],
        danger: ["bg-error text-content-inverse", "border border-error", "hover:opacity-90"],

        /** Link-style button */
        link: ["bg-transparent text-accent underline-offset-4", "hover:underline"],
      },

      /**
       * Size variants (DEFAULT sizes - fully overridable via className)
       */
      size: {
        sm: "h-8 px-3 text-sm gap-1.5",
        md: "h-10 px-4 text-base gap-2",
        lg: "h-12 px-6 text-lg gap-2.5",
      },

      /**
       * Icon only mode (square button)
       */
      iconOnly: {
        true: "",
        false: "",
      },

      /**
       * Loading state
       */
      loading: {
        true: "opacity-60 cursor-wait",
        false: "",
      },

      /**
       * Active state (visual highlight)
       */
      active: {
        true: "ring-2 ring-brand ring-offset-2",
        false: "",
      },

      /**
       * Full width button
       */
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },

      /**
       * Rounded/pill shape
       */
      rounded: {
        true: "rounded-full",
        false: "rounded-md",
      },
    },

    /**
     * Compound variants (combinations)
     */
    compoundVariants: [
      // Icon-only size adjustments (square shape)
      {
        iconOnly: true,
        size: "sm",
        className: "w-8 px-0",
      },
      {
        iconOnly: true,
        size: "md",
        className: "w-10 px-0",
      },
      {
        iconOnly: true,
        size: "lg",
        className: "w-12 px-0",
      },
    ],

    defaultVariants: {
      variant: "primary",
      size: "md",
      iconOnly: false,
      loading: false,
      active: false,
      fullWidth: false,
      rounded: false,
    },
  },
);

/**
 * Icon size mapping based on button size
 * Can be overridden via iconClassName prop
 */
export const iconSizeMap = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;
