import { cva } from "class-variance-authority";

export const commandDialogVariants = cva([
  "fixed inset-0 z-50 flex items-start justify-center pt-[20vh]",
  "bg-black/50 animate-in fade-in-0",
]);

export const commandContainerVariants = cva([
  "w-full max-w-lg bg-background rounded-lg shadow-lg border border-border",
  "animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4",
]);

export const commandInputVariants = cva([
  "w-full px-4 py-3 text-base border-b border-border",
  "focus:outline-none bg-transparent",
]);

export const commandListVariants = cva([
  "max-h-[400px] overflow-y-auto p-2",
]);

export const commandGroupVariants = cva(["mb-2 last:mb-0"]);

export const commandGroupHeadingVariants = cva([
  "px-3 py-2 text-xs font-semibold text-muted-foreground",
]);

export const commandItemVariants = cva(
  [
    "flex items-center gap-3 px-3 py-2 rounded-md text-sm",
    "cursor-pointer select-none outline-none transition-colors",
    "[&>svg]:h-4 [&>svg]:w-4",
  ],
  {
    variants: {
      selected: {
        true: "bg-brand text-white",
        false: "hover:bg-muted",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed pointer-events-none",
        false: "",
      },
    },
    defaultVariants: {
      selected: false,
      disabled: false,
    },
  }
);

export const commandEmptyVariants = cva([
  "py-6 text-center text-sm text-muted-foreground",
]);

export const commandShortcutVariants = cva([
  "ml-auto text-xs text-muted-foreground",
]);
