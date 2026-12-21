import { cva } from "class-variance-authority";

/**
 * Text component variants
 *
 * Typography system based on .design.bdc specifications:
 * - Font: Space Grotesk (primary), Space Mono (mono)
 * - Scale: 1.25 ratio
 * - All styles use semantic design tokens
 * - Fully overridable via className prop
 *
 * @example
 * // Use built-in variant
 * <Text variant="h1">Heading</Text>
 *
 * @example
 * // Override with custom size
 * <Text variant="body" className="text-3xl">Custom Large</Text>
 *
 * @example
 * // Responsive sizing
 * <Text className="text-sm md:text-base lg:text-lg">Responsive</Text>
 */
export const textVariants = cva(
  // Base styles
  "",
  {
    variants: {
      /**
       * Typography variants (size + weight + line height + letter spacing)
       * Based on 1.25 scale ratio from .design.bdc
       */
      variant: {
        /** Extra large display text (76px / 4.768rem) */
        display: "text-6xl font-bold leading-none tracking-tight",

        /** H1 - Primary heading (49px / 3.052rem) */
        h1: "text-5xl font-bold leading-tight tracking-tight",

        /** H2 - Secondary heading (39px / 2.441rem) */
        h2: "text-4xl font-semibold leading-tight tracking-tight",

        /** H3 - Tertiary heading (31px / 1.953rem) */
        h3: "text-3xl font-semibold leading-snug",

        /** H4 - Small heading (25px / 1.563rem) */
        h4: "text-2xl font-semibold leading-snug",

        /** H5 - Extra small heading (20px / 1.25rem) */
        h5: "text-xl font-medium leading-normal",

        /** H6 - Smallest heading (16px / 1rem) */
        h6: "text-lg font-medium leading-normal",

        /** Body - Regular text (16px / 1rem) */
        body: "text-base font-normal leading-normal",

        /** Body Large - Larger body text (20px / 1.25rem) */
        bodyLarge: "text-lg font-normal leading-relaxed",

        /** Body Small - Smaller body text (13px / 0.8rem) */
        bodySmall: "text-sm font-normal leading-normal",

        /** Small - Small text (13px / 0.8rem) */
        small: "text-sm font-normal leading-snug",

        /** Caption - Tiny text (10px / 0.64rem) */
        caption: "text-xs font-medium leading-snug tracking-wide",

        /** Label - Form label text (14px / 0.875rem) */
        label: "text-sm font-medium leading-normal",

        /** Code - Inline code text (14px / 0.875rem) */
        code: "text-sm font-mono leading-normal bg-muted px-1.5 py-0.5 rounded",
      },

      /**
       * Semantic color tokens from variables.css
       */
      color: {
        /** Primary content color */
        primary: "text-content",

        /** Secondary text */
        secondary: "text-content-secondary",

        /** Muted/disabled text */
        muted: "text-content-muted",

        /** Inverse text (white on dark) */
        inverse: "text-content-inverse",

        /** Accent/brand color */
        accent: "text-accent",

        /** Success state */
        success: "text-success",

        /** Warning state */
        warning: "text-warning",

        /** Error state */
        error: "text-error",
      },

      /**
       * Font family
       */
      font: {
        /** Space Grotesk (primary font) */
        primary: "font-sans",

        /** Space Mono (monospace) */
        mono: "font-mono",
      },

      /**
       * Font weight override
       */
      weight: {
        normal: "font-normal",
        medium: "font-medium",
        semibold: "font-semibold",
        bold: "font-bold",
      },

      /**
       * Text alignment
       */
      align: {
        left: "text-left",
        center: "text-center",
        right: "text-right",
      },

      /**
       * Text decoration
       */
      decoration: {
        none: "",
        underline: "underline",
        "line-through": "line-through",
      },

      /**
       * Text transform
       */
      transform: {
        none: "normal-case",
        uppercase: "uppercase",
        lowercase: "lowercase",
        capitalize: "capitalize",
      },

      /**
       * Whitespace handling
       */
      whitespace: {
        normal: "whitespace-normal",
        nowrap: "whitespace-nowrap",
        pre: "whitespace-pre",
        "pre-line": "whitespace-pre-line",
        "pre-wrap": "whitespace-pre-wrap",
      },

      /**
       * Truncate (single line ellipsis)
       */
      truncate: {
        true: "truncate",
        false: "",
      },

      /**
       * Break long words
       */
      breakWord: {
        true: "break-words",
        false: "",
      },
    },

    defaultVariants: {
      variant: "body",
      align: "left",
      decoration: "none",
      transform: "none",
      whitespace: "normal",
      truncate: false,
      breakWord: false,
    },
  },
);
