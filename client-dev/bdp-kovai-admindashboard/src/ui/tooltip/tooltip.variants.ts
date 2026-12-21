import { cva } from "class-variance-authority";

export const tooltipContentVariants = cva(
  [
    "absolute z-50 px-3 py-1.5 text-sm",
    "bg-foreground text-background",
    "rounded-md shadow-md",
    "pointer-events-none",
    "max-w-xs break-words",
    "animate-in fade-in-0 zoom-in-95",
  ],
  {
    variants: {
      placement: {
        top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
        bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
        left: "right-full top-1/2 -translate-y-1/2 mr-2",
        right: "left-full top-1/2 -translate-y-1/2 ml-2",
      },
    },
    defaultVariants: {
      placement: "top",
    },
  }
);

export const tooltipArrowVariants = cva(
  [
    "absolute w-2 h-2 bg-foreground rotate-45",
  ],
  {
    variants: {
      placement: {
        top: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
        bottom: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
        left: "right-0 top-1/2 -translate-y-1/2 translate-x-1/2",
        right: "left-0 top-1/2 -translate-y-1/2 -translate-x-1/2",
      },
    },
    defaultVariants: {
      placement: "top",
    },
  }
);
