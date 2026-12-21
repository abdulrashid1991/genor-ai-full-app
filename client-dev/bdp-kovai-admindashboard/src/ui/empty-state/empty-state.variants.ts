import { cva } from "class-variance-authority";

export const emptyStateVariants = cva(
  ["flex flex-col items-center justify-center text-center"],
  {
    variants: {
      size: {
        sm: "py-8 px-4",
        md: "py-12 px-6",
        lg: "py-16 px-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const emptyStateIconVariants = cva(
  ["text-muted-foreground mb-4"],
  {
    variants: {
      size: {
        sm: "[&>svg]:w-12 [&>svg]:h-12",
        md: "[&>svg]:w-16 [&>svg]:h-16",
        lg: "[&>svg]:w-24 [&>svg]:h-24",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const emptyStateTitleVariants = cva(["font-semibold text-foreground"], {
  variants: {
    size: {
      sm: "text-base mb-1",
      md: "text-lg mb-2",
      lg: "text-xl mb-3",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const emptyStateDescriptionVariants = cva(
  ["text-muted-foreground max-w-md"],
  {
    variants: {
      size: {
        sm: "text-xs mb-3",
        md: "text-sm mb-4",
        lg: "text-base mb-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);
