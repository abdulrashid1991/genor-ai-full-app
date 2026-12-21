import { cva } from "class-variance-authority";

export const dialogBackdropVariants = cva([
  "fixed inset-0 z-50 bg-black/50",
  "animate-in fade-in-0",
]);

export const dialogContentVariants = cva(
  [
    "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
    "w-full max-h-[90vh] overflow-y-auto",
    "bg-background border border-border rounded-lg shadow-lg",
    "animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4",
  ],
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        full: "max-w-full m-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const dialogHeaderVariants = cva([
  "flex flex-col gap-1 px-6 py-4 border-b border-border",
]);

export const dialogTitleVariants = cva([
  "text-lg font-semibold text-foreground",
]);

export const dialogDescriptionVariants = cva([
  "text-sm text-muted-foreground",
]);

export const dialogBodyVariants = cva(["px-6 py-4"]);

export const dialogFooterVariants = cva(["px-6 py-4 border-t border-border"], {
  variants: {
    align: {
      start: "flex justify-start gap-2",
      center: "flex justify-center gap-2",
      end: "flex justify-end gap-2",
      between: "flex justify-between gap-2",
    },
  },
  defaultVariants: {
    align: "end",
  },
});

export const dialogCloseButtonVariants = cva([
  "absolute right-4 top-4 p-1 rounded-md",
  "opacity-70 hover:opacity-100",
  "transition-opacity",
  "hover:bg-muted",
  "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
  "[&>svg]:h-4 [&>svg]:w-4",
]);
