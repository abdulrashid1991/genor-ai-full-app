import { cva } from "class-variance-authority";

export const popoverContentVariants = cva(
  [
    "absolute z-50 rounded-md border border-border bg-background shadow-lg",
    "p-4 text-sm",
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
      placement: "bottom",
    },
  }
);

export const popoverArrowVariants = cva(
  ["absolute w-3 h-3 bg-background border-border rotate-45"],
  {
    variants: {
      placement: {
        top: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 border-r border-b",
        bottom: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 border-l border-t",
        left: "right-0 top-1/2 -translate-y-1/2 translate-x-1/2 border-t border-r",
        right: "left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 border-b border-l",
      },
    },
    defaultVariants: {
      placement: "bottom",
    },
  }
);
