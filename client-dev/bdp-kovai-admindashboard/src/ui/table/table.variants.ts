import { cva } from "class-variance-authority";

/**
 * Table Container Variants
 */
export const tableContainerVariants = cva("overflow-x-auto border border-border", {
  variants: {},
  defaultVariants: {},
});

/**
 * Table Variants
 */
export const tableVariants = cva("border-collapse", {
  variants: {
    variant: {
      default: "border-separate border-spacing-0",
      bordered: "border border-border",
      borderless: "",
    },
    size: {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    fullWidth: {
      true: "w-full",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
    fullWidth: true,
  },
});

/**
 * TableHeader Variants
 */
export const tableHeaderVariants = cva("bg-muted");

/**
 * TableRow Variants
 */
export const tableRowVariants = cva("border-b border-border transition-colors", {
  variants: {
    hoverable: {
      true: "hover:bg-muted/50 cursor-pointer",
      false: "",
    },
    selected: {
      true: "bg-brand/10",
      false: "",
    },
    striped: {
      true: "even:bg-muted/30",
      false: "",
    },
  },
  defaultVariants: {
    hoverable: false,
    selected: false,
    striped: false,
  },
});

/**
 * TableHead Variants
 */
export const tableHeadVariants = cva("font-semibold text-foreground border-b-2 border-border", {
  variants: {
    size: {
      sm: "px-3 py-2",
      md: "px-4 py-3",
      lg: "px-6 py-4",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
    sortable: {
      true: "cursor-pointer select-none hover:bg-muted/50",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    align: "left",
    sortable: false,
  },
});

/**
 * TableCell Variants
 */
export const tableCellVariants = cva("text-foreground", {
  variants: {
    size: {
      sm: "px-3 py-2",
      md: "px-4 py-3",
      lg: "px-6 py-4",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "md",
    align: "left",
  },
});

/**
 * TableCaption Variants
 */
export const tableCaptionVariants = cva("text-muted-foreground text-sm mt-2");
