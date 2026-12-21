import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import type { FormHelperProps } from "./form-helper.types";
import { formHelperVariants } from "./form-helper.variants";

/**
 * FormHelper Component
 *
 * Displays helper text for form fields.
 *
 * @example
 * ```tsx
 * <FormHelper>Enter your email address</FormHelper>
 * ```
 */
export const FormHelper = forwardRef<HTMLParagraphElement, FormHelperProps>(
  ({ size = "md", className, children, ...props }, ref) => {
    if (!children) return null;

    return (
      <p ref={ref} className={twMerge(formHelperVariants({ size }), className)} {...props}>
        {children}
      </p>
    );
  }
);

FormHelper.displayName = "FormHelper";
