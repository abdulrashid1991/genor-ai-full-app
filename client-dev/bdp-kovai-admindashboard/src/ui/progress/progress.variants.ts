import { cva } from "class-variance-authority";

export const progressContainerVariants = cva(
  ["relative overflow-hidden bg-muted"],
  {
    variants: {
      variant: {
        linear: "w-full rounded-full",
        circular: "rounded-full",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
    },
    compoundVariants: [
      { variant: "linear", size: "sm", class: "h-1" },
      { variant: "linear", size: "md", class: "h-2" },
      { variant: "linear", size: "lg", class: "h-3" },
      { variant: "circular", size: "sm", class: "w-12 h-12" },
      { variant: "circular", size: "md", class: "w-16 h-16" },
      { variant: "circular", size: "lg", class: "w-24 h-24" },
    ],
    defaultVariants: {
      variant: "linear",
      size: "md",
    },
  }
);

export const progressBarVariants = cva(
  ["h-full transition-all duration-300 ease-in-out"],
  {
    variants: {
      color: {
        brand: "bg-brand",
        success: "bg-success",
        warning: "bg-warning",
        error: "bg-error",
        info: "bg-info",
      },
      indeterminate: {
        true: "animate-progress-indeterminate",
        false: "",
      },
    },
    defaultVariants: {
      color: "brand",
      indeterminate: false,
    },
  }
);
