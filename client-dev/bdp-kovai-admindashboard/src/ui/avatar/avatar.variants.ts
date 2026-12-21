import { cva } from "class-variance-authority";

export const avatarVariants = cva(
  [
    "relative inline-flex items-center justify-center overflow-hidden",
    "bg-muted text-foreground font-medium uppercase",
    "select-none shrink-0",
  ],
  {
    variants: {
      size: {
        xs: "h-6 w-6 text-xs",
        sm: "h-8 w-8 text-sm",
        md: "h-10 w-10 text-base",
        lg: "h-12 w-12 text-lg",
        xl: "h-16 w-16 text-xl",
      },
      shape: {
        circular: "rounded-full",
        square: "rounded-md",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "circular",
    },
  }
);

export const avatarImageVariants = cva(["w-full h-full object-cover"]);

export const avatarStatusVariants = cva(
  [
    "absolute bottom-0 right-0 rounded-full border-2 border-background",
  ],
  {
    variants: {
      size: {
        xs: "h-2 w-2",
        sm: "h-2.5 w-2.5",
        md: "h-3 w-3",
        lg: "h-3.5 w-3.5",
        xl: "h-4 w-4",
      },
      status: {
        online: "bg-success",
        offline: "bg-muted-foreground",
        away: "bg-warning",
        busy: "bg-error",
      },
    },
    defaultVariants: {
      size: "md",
      status: "online",
    },
  }
);

export const avatarGroupVariants = cva(["flex items-center -space-x-2"]);
