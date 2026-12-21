import { cva } from "class-variance-authority";

export const dropdownMenuContentVariants = cva(
  [
    "absolute z-50 min-w-[200px] rounded-md border border-border bg-background shadow-lg",
    "p-1",
    "animate-in fade-in-0 zoom-in-95",
  ],
  {
    variants: {
      placement: {
        "bottom-start": "top-full left-0 mt-2",
        "bottom-end": "top-full right-0 mt-2",
        "top-start": "bottom-full left-0 mb-2",
        "top-end": "bottom-full right-0 mb-2",
      },
    },
    defaultVariants: {
      placement: "bottom-start",
    },
  },
);

export const dropdownMenuItemVariants = cva(
  [
    "relative flex items-center gap-2 px-3 py-2 rounded-sm text-sm",
    "cursor-pointer select-none outline-none transition-colors",
    "focus:bg-muted",
    "[&>svg]:!h-4 [&>svg]:!w-4",
  ],
  {
    variants: {
      disabled: {
        true: "opacity-50 cursor-not-allowed pointer-events-none",
        false: "hover:bg-muted",
      },
      destructive: {
        true: "text-error focus:bg-error/10 hover:bg-error/10",
        false: "text-foreground",
      },
    },
    defaultVariants: {
      disabled: false,
      destructive: false,
    },
  },
);

export const dropdownMenuSeparatorVariants = cva(["h-px my-1 bg-border"]);

export const dropdownMenuLabelVariants = cva([
  "px-3 py-2 text-xs font-semibold text-muted-foreground",
]);
