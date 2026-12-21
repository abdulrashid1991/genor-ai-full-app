import { cva } from "class-variance-authority";

export const tabsListVariants = cva(["inline-flex items-center gap-1"], {
  variants: {
    variant: {
      default: "bg-muted p-1 rounded-lg",
      pills: "gap-2",
      underline: "border-b border-border",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const tabsTriggerVariants = cva(
  [
    "inline-flex items-center justify-center whitespace-nowrap",
    "px-4 py-2 text-sm font-medium",
    "transition-all",
    "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ],
  {
    variants: {
      variant: {
        default: [
          "rounded-md",
          "data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
          "data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground",
        ],
        pills: [
          "rounded-full",
          "data-[state=active]:bg-brand data-[state=active]:text-white",
          "data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:bg-muted data-[state=inactive]:hover:text-foreground",
        ],
        underline: [
          "rounded-none border-b-2 border-transparent",
          "data-[state=active]:border-brand data-[state=active]:text-brand",
          "data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground data-[state=inactive]:hover:border-muted",
        ],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const tabsContentVariants = cva([
  "mt-6 focus:outline-none",
  "animate-in fade-in-0 slide-in-from-bottom-1",
]);
