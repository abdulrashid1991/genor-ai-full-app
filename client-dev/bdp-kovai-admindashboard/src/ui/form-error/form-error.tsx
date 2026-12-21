import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { AlertCircle } from "lucide-react";
import type { FormErrorProps } from "./form-error.types";
import { formErrorVariants, errorIconSizeMap } from "./form-error.variants";

/**
 * FormError Component
 *
 * Displays error messages for form fields with icon.
 *
 * @example
 * ```tsx
 * <FormError>This field is required</FormError>
 * ```
 */
export const FormError = forwardRef<HTMLParagraphElement, FormErrorProps>(
  ({ size = "md", showIcon = true, className, children, ...props }, ref) => {
    if (!children) return null;

    return (
      <p ref={ref} className={twMerge(formErrorVariants({ size }), className)} {...props}>
        {showIcon && <AlertCircle className={errorIconSizeMap[size]} aria-hidden="true" />}
        <span>{children}</span>
      </p>
    );
  }
);

FormError.displayName = "FormError";
