import { cva } from "class-variance-authority";

export const breadcrumbVariants = cva([
  "flex items-center flex-wrap gap-1 text-sm",
]);

export const breadcrumbItemVariants = cva(["inline-flex items-center gap-1"], {
  variants: {
    current: {
      true: "text-foreground font-medium",
      false: "text-muted-foreground hover:text-foreground",
    },
  },
  defaultVariants: {
    current: false,
  },
});

export const breadcrumbLinkVariants = cva(
  ["transition-colors hover:underline"],
  {
    variants: {
      current: {
        true: "cursor-default pointer-events-none",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      current: false,
    },
  }
);

export const breadcrumbSeparatorVariants = cva([
  "text-muted-foreground select-none",
  "mx-1",
]);
