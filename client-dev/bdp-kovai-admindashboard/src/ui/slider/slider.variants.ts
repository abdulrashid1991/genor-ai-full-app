import { cva } from "class-variance-authority";

export const sliderContainerVariants = cva(["relative w-full flex items-center"]);

export const sliderTrackVariants = cva(
  ["relative w-full bg-muted rounded-full overflow-hidden"],
  {
    variants: {
      size: {
        sm: "h-1",
        md: "h-2",
        lg: "h-3",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      size: "md",
      disabled: false,
    },
  }
);

export const sliderRangeVariants = cva([
  "absolute h-full bg-brand rounded-full",
]);

export const sliderThumbVariants = cva(
  [
    "absolute top-1/2 -translate-y-1/2 -translate-x-1/2",
    "bg-background border-2 border-brand rounded-full",
    "transition-transform hover:scale-110",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
  ],
  {
    variants: {
      size: {
        sm: "w-3 h-3",
        md: "w-4 h-4",
        lg: "w-5 h-5",
      },
      disabled: {
        true: "cursor-not-allowed hover:scale-100",
        false: "cursor-grab active:cursor-grabbing",
      },
    },
    defaultVariants: {
      size: "md",
      disabled: false,
    },
  }
);

export const sliderLabelVariants = cva([
  "absolute -top-8 left-1/2 -translate-x-1/2",
  "px-2 py-1 bg-foreground text-background text-xs rounded",
]);
