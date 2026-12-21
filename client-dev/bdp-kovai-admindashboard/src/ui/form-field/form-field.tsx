import { forwardRef, cloneElement } from "react";
import { twMerge } from "tailwind-merge";
import { Label } from "../label";
import { FormError } from "../form-error";
import { FormHelper } from "../form-helper";
import type { FormFieldProps } from "./form-field.types";
import { formFieldVariants } from "./form-field.variants";

/**
 * FormField Component
 *
 * Wrapper that combines Label, Input/Textarea, Error, and Helper text.
 * Automatically handles error/helper text display and passes props to child.
 *
 * @example
 * ```tsx
 * <FormField
 *   label="Email Address"
 *   htmlFor="email"
 *   required
 *   error={formik.errors.email}
 *   helperText="We'll never share your email"
 * >
 *   <Input {...formik.getFieldProps('email')} />
 * </FormField>
 * ```
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  (
    {
      label,
      children,
      error,
      helperText,
      required,
      size = "md",
      htmlFor,
      labelDescription,
      hideLabel,
      className,
      ...props
    },
    ref,
  ) => {
    // Determine error message
    const errorMessage = typeof error === "string" ? error : undefined;
    const hasError = Boolean(error);

    // Clone child element and pass error prop if it doesn't already have one
    const childElement = cloneElement(children, {
      id: htmlFor || (children.props as any).id,
      // error: (children.props as any).error !== undefined ? (children.props as any).error : error,
      size: (children.props as any).size || size,
    } as any);

    return (
      <div ref={ref} className={twMerge(formFieldVariants({ size }), className)} {...props}>
        {/* Label */}
        {label && (
          <Label
            htmlFor={htmlFor}
            required={required}
            size={size}
            description={labelDescription}
            className={hideLabel ? "sr-only" : ""}
          >
            {label}
          </Label>
        )}

        {/* Input Field */}
        {childElement}

        {/* Error or Helper Text */}
        {hasError && errorMessage ? (
          <FormError size={size}>{errorMessage}</FormError>
        ) : (
          helperText && <FormHelper size={size}>{helperText}</FormHelper>
        )}
      </div>
    );
  },
);

FormField.displayName = "FormField";
