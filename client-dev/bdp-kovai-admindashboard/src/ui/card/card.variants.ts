import { cva } from "class-variance-authority";

export const cardVariants = cva(["rounded-lg transition-all"], {
  variants: {
    variant: {
      default: "bg-card border border-border",
      outlined: "bg-transparent border-2 border-border",
      elevated: "bg-card shadow-lg",
    },
    padding: {
      none: "p-0",
      sm: "p-0",
      md: "p-0",
      lg: "p-0",
    },
    hoverable: {
      true: "hover:shadow-md",
      false: "",
    },
    clickable: {
      true: "cursor-pointer",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
    hoverable: false,
    clickable: false,
  },
});

export const cardHeaderVariants = cva(["border-b border-border"], {
  variants: {
    hasPadding: {
      true: "px-6 py-4",
      false: "",
    },
  },
  defaultVariants: {
    hasPadding: true,
  },
});

export const cardBodyVariants = cva([""], {
  variants: {
    hasPadding: {
      true: "p-6",
      false: "",
    },
  },
  defaultVariants: {
    hasPadding: true,
  },
});

export const cardFooterVariants = cva(["border-t border-border"], {
  variants: {
    hasPadding: {
      true: "px-6 py-4 gap-2",
      false: "",
    },
    align: {
      start: "flex justify-start",
      center: "flex justify-center",
      end: "flex justify-end",
      between: "flex justify-between",
    },
  },
  defaultVariants: {
    hasPadding: true,
    align: "end",
  },
});
