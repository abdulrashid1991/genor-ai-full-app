import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import type { LabelProps } from "./label.types";
import { labelVariants, descriptionVariants } from "./label.variants";

/**
 * Label Component
 *
 * Accessible form label with required indicator.
 *
 * @example
 * ```tsx
 * <Label htmlFor="email" required>
 *   Email Address
 * </Label>
 * ```
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ size = "md", required, disabled, description, className, children, ...props }, ref) => {
    return (
      <div className="inline-block">
        <label
          ref={ref}
          className={twMerge(labelVariants({ size, disabled }), className)}
          {...props}
        >
          {children}
          {required && (
            <span className="text-error ml-1" aria-label="required">
              *
            </span>
          )}
        </label>
        {description && (
          <p className={descriptionVariants({ size })}>{description}</p>
        )}
      </div>
    );
  }
);

Label.displayName = "Label";
