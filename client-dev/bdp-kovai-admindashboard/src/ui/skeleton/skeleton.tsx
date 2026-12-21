import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { skeletonVariants } from "./skeleton.variants";
import type { SkeletonProps } from "./skeleton.types";

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = "rectangular",
      width,
      height,
      animation = "pulse",
      className,
      style,
      ...props
    },
    ref
  ) => {
    const inlineStyle: React.CSSProperties = {
      ...style,
      ...(width && { width: typeof width === "number" ? `${width}px` : width }),
      ...(height && { height: typeof height === "number" ? `${height}px` : height }),
    };

    return (
      <div
        ref={ref}
        className={twMerge(
          skeletonVariants({ variant, animation }),
          className
        )}
        style={inlineStyle}
        aria-live="polite"
        aria-busy="true"
        {...props}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";
