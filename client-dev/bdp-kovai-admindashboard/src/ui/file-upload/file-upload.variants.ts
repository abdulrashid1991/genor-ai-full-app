import { cva } from "class-variance-authority";

export const fileUploadContainerVariants = cva(
  [
    "relative border-2 border-dashed rounded-lg p-6",
    "transition-colors cursor-pointer",
    "hover:border-brand hover:bg-brand/5",
  ],
  {
    variants: {
      disabled: {
        true: "opacity-50 cursor-not-allowed hover:border-border hover:bg-transparent",
        false: "",
      },
      error: {
        true: "border-error hover:border-error",
        false: "border-border",
      },
      dragActive: {
        true: "border-brand bg-brand/10",
        false: "",
      },
    },
    defaultVariants: {
      disabled: false,
      error: false,
      dragActive: false,
    },
  }
);

export const fileUploadContentVariants = cva([
  "flex flex-col items-center justify-center gap-2 text-center",
]);

export const filePreviewVariants = cva([
  "mt-4 space-y-2",
]);

export const fileItemVariants = cva([
  "flex items-center gap-3 p-3 bg-muted rounded-md",
]);
