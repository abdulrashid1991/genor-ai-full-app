import { cva } from "class-variance-authority";

export const phoneInputContainerVariants = cva(["flex flex-col gap-1"]);

export const phoneInputWrapperVariants = cva([
  "flex items-center rounded-md border-2 border-border overflow-hidden",
  "transition-colors focus-within:border-brand",
]);

export const countryCodeVariants = cva([
  "px-3 py-2 bg-muted text-foreground font-medium border-r-2 border-border",
  "whitespace-nowrap",
]);

export const phoneInputFieldVariants = cva([
  "flex-1 px-3 py-2 bg-background text-foreground",
  "focus:outline-none",
  "disabled:opacity-50 disabled:cursor-not-allowed",
]);
