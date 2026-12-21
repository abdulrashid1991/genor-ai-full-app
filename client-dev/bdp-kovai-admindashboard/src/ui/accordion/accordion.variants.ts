import { cva } from "class-variance-authority";

export const accordionVariants = cva(["w-full"], {
  variants: {
    variant: {
      default: "border-b border-border",
      bordered: "border border-border rounded-lg overflow-hidden",
      separated: "space-y-2",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const accordionItemVariants = cva([""], {
  variants: {
    variant: {
      default: "border-t border-border first:border-t-0",
      bordered: "border-b border-border last:border-b-0",
      separated: "border border-border rounded-lg overflow-hidden",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const accordionTriggerVariants = cva([
  "flex w-full items-center justify-between py-4 px-4",
  "text-left font-medium text-foreground",
  "transition-all",
  "hover:bg-muted/50",
  "focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
  "disabled:opacity-50 disabled:cursor-not-allowed",
  "group",
  "[&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 [&>svg]:transition-transform",
  "[&[data-state=open]>svg]:rotate-180",
]);

export const accordionContentVariants = cva([
  "overflow-hidden text-sm transition-all duration-200",
  "data-[state=closed]:animate-accordion-up data-[state=closed]:h-0",
  "data-[state=open]:animate-accordion-down data-[state=open]:h-auto",
]);
