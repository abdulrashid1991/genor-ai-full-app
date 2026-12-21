import { cva } from "class-variance-authority";

export const alertVariants = cva(
  [
    "relative w-full rounded-lg p-4 border",
    "flex items-start gap-3",
    "[&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: ["bg-background border-border", "text-content", "[&>svg]:text-content"],
        success: [
          "bg-success/10 border-success/30",
          "text-content",
          "[&>svg]:text-success",
          "[&>div]:text-content",
        ],
        warning: [
          "bg-warning/10 border-warning/30",
          "text-content",
          "[&>svg]:text-warning",
          "[&>div]:text-content",
        ],
        error: [
          "bg-error/10 border-error/30",
          "text-content",
          "[&>svg]:text-error",
          "[&>div]:text-content",
        ],
        info: [
          "bg-info/10 border-info/30",
          "text-content",
          "[&>svg]:text-info",
          "[&>div]:text-content",
        ],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const alertCloseButtonVariants = cva(
  [
    "absolute right-2 top-2 p-1 rounded-md",
    "opacity-70 hover:opacity-100",
    "transition-opacity",
    "focus:outline-none focus:ring-2 focus:ring-offset-2",
    "[&>svg]:h-4 [&>svg]:w-4",
  ],
  {
    variants: {
      variant: {
        default: "hover:bg-muted focus:ring-brand",
        success: "hover:bg-success/20 focus:ring-success",
        warning: "hover:bg-warning/20 focus:ring-warning",
        error: "hover:bg-error/20 focus:ring-error",
        info: "hover:bg-info/20 focus:ring-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
