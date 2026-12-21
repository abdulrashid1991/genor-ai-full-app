import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { ChevronDown } from "lucide-react";
import type { SelectProps } from "./select.types";
import {
  selectContainerVariants,
  selectVariants,
  selectIconVariants,
  selectChevronVariants,
  selectHelperVariants,
} from "./select.variants";

/**
 * Select Component
 *
 * Native HTML select with CVA styling. Works with plain React and Formik.
 *
 * @example
 * ```tsx
 * <Select
 *   value={country}
 *   onChange={(e) => setCountry(e.target.value)}
 *   placeholder="Select country"
 * >
 *   <option value="us">United States</option>
 *   <option value="uk">United Kingdom</option>
 *   <option value="ca">Canada</option>
 * </Select>
 * ```
 *
 * @example With Formik
 * ```tsx
 * <Select
 *   {...formik.getFieldProps('country')}
 *   error={formik.touched.country && formik.errors.country}
 * >
 *   <option value="">Choose...</option>
 *   <option value="us">United States</option>
 * </Select>
 * ```
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      variant = "default",
      size = "md",
      error,
      success,
      fullWidth = false,
      iconLeft: IconLeft,
      helperText,
      placeholder,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const hasError = Boolean(error);
    const errorMessage = typeof error === "string" ? error : undefined;
    const hasIconLeft = Boolean(IconLeft);

    return (
      <div className={selectContainerVariants({ fullWidth })}>
        {/* Select with Icons */}
        <div className={selectContainerVariants({ fullWidth })}>
          {/* Left Icon */}
          {IconLeft && <IconLeft className={selectIconVariants({ size })} aria-hidden="true" />}

          {/* Select Element */}
          <select
            ref={ref}
            className={twMerge(
              selectVariants({ variant, size, error: hasError, success, fullWidth, hasIconLeft }),
              className,
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {children}
          </select>

          {/* Chevron Icon (Dropdown Indicator) */}
          <ChevronDown className={selectChevronVariants({ size })} aria-hidden="true" />
        </div>

        {/* Helper Text or Error Message */}
        {(hasError && errorMessage) || helperText ? (
          <p className={selectHelperVariants({ size, error: hasError })}>
            {hasError && errorMessage ? errorMessage : helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Select.displayName = "Select";
