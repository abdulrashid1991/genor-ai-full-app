import { cva } from "class-variance-authority";

export const ratingContainerVariants = cva(["inline-flex items-center gap-1"]);

export const ratingIconVariants = cva(
  [
    "transition-all cursor-pointer",
  ],
  {
    variants: {
      size: {
        sm: "w-4 h-4",
        md: "w-6 h-6",
        lg: "w-8 h-8",
      },
      filled: {
        true: "text-warning fill-warning",
        false: "text-muted-foreground",
      },
      readOnly: {
        true: "cursor-default",
        false: "hover:scale-110",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      filled: false,
      readOnly: false,
      disabled: false,
    },
  }
);
