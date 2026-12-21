import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import {
  progressContainerVariants,
  progressBarVariants,
} from "./progress.variants";
import type { ProgressProps } from "./progress.types";

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      variant = "linear",
      size = "md",
      color = "brand",
      showLabel = false,
      label,
      indeterminate = false,
      className,
      ...props
    },
    ref
  ) => {
    const percentage = indeterminate ? 0 : Math.min(Math.max((value / max) * 100, 0), 100);
    const displayLabel = label || (showLabel ? `${Math.round(percentage)}%` : null);

    if (variant === "circular") {
      // Circular progress using SVG
      const circumference = 2 * Math.PI * 40; // radius = 40
      const strokeDashoffset = circumference - (percentage / 100) * circumference;
      
      const sizeMap = { sm: 48, md: 64, lg: 96 };
      const strokeWidthMap = { sm: 4, md: 6, lg: 8 };
      const svgSize = sizeMap[size];
      const strokeWidth = strokeWidthMap[size];

      return (
        <div
          ref={ref}
          className={twMerge("relative inline-flex items-center justify-center", className)}
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : value}
          aria-valuemin={0}
          aria-valuemax={max}
          {...props}
        >
          <svg
            width={svgSize}
            height={svgSize}
            viewBox="0 0 100 100"
            className={indeterminate ? "animate-spin" : ""}
          >
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-muted"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={indeterminate ? circumference * 0.75 : strokeDashoffset}
              className={twMerge(
                "transition-all duration-300 ease-in-out -rotate-90 origin-center",
                color === "brand" && "text-brand",
                color === "success" && "text-success",
                color === "warning" && "text-warning",
                color === "error" && "text-error",
                color === "info" && "text-info"
              )}
              style={{ transformOrigin: "50% 50%" }}
            />
          </svg>
          {displayLabel && (
            <span className="absolute text-xs font-medium">{displayLabel}</span>
          )}
        </div>
      );
    }

    // Linear progress
    return (
      <div className="w-full">
        <div
          ref={ref}
          className={twMerge(
            progressContainerVariants({ variant, size }),
            className
          )}
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : value}
          aria-valuemin={0}
          aria-valuemax={max}
          {...props}
        >
          <div
            className={progressBarVariants({ color, indeterminate })}
            style={indeterminate ? undefined : { width: `${percentage}%` }}
          />
        </div>
        {displayLabel && (
          <div className="mt-1 text-xs text-muted-foreground text-center">
            {displayLabel}
          </div>
        )}
      </div>
    );
  }
);

Progress.displayName = "Progress";
