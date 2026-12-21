import { cva } from "class-variance-authority";

export const otpContainerVariants = cva(["flex items-center gap-2"]);

export const otpInputVariants = cva(
  [
    "w-12 h-12 text-center text-lg font-semibold rounded-md border-2",
    "transition-all",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
  ],
  {
    variants: {
      error: {
        true: "border-error focus:border-error focus:ring-error",
        false: "border-border focus:border-brand",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed bg-muted",
        false: "bg-background",
      },
    },
    defaultVariants: {
      error: false,
      disabled: false,
    },
  }
);
