import { cva } from "class-variance-authority";

export const skeletonVariants = cva(["bg-muted"], {
  variants: {
    variant: {
      text: "rounded h-4",
      circular: "rounded-full",
      rectangular: "rounded-md",
    },
    animation: {
      pulse: "animate-pulse",
      wave: "animate-wave",
      none: "",
    },
  },
  defaultVariants: {
    variant: "rectangular",
    animation: "pulse",
  },
});
