import { forwardRef, useState } from "react";
import { cn } from "@app/utils/cn";
import {
  inputVariants,
  inputContainerVariants,
  inputIconVariants,
  helperTextVariants,
} from "./input.variants";
import type { InputProps } from "./input.types";
import { AlertCircle, CheckCircle } from "lucide-react";

/**
 * Input Component
 *
 * Text input field that works with plain React and Formik.
 *
 * Features:
 * - Works with plain React (controlled/uncontrolled)
 * - Formik compatible (use with getFieldProps)
 * - Size variants (sm, md, lg)
 * - Visual variants (default, filled, unstyled)
 * - Error and success states
 * - Icon support (left and right)
 * - Helper text and error messages
 * - Character count
 * - Full Tailwind override
 *
 * @example
 * // Plain React (controlled)
 * const [email, setEmail] = useState('');
 * <Input
 *   type="email"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   placeholder="Email"
 * />
 *
 * @example
 * // With Formik
 * const formik = useFormik({...});
 * <Input
 *   {...formik.getFieldProps('email')}
 *   error={formik.touched.email && formik.errors.email}
 * />
 *
 * @example
 * // With error
 * <Input
 *   name="email"
 *   error="Invalid email address"
 *   helperText="Enter a valid email"
 * />
 *
 * @example
 * // With icons
 * <Input
 *   iconLeft={Mail}
 *   placeholder="Email"
 * />
 *
 * @example
 * // Character count
 * <Input
 *   maxLength={100}
 *   showCount
 * />
 *
 * @example
 * // Sizes
 * <Input size="sm" placeholder="Small" />
 * <Input size="md" placeholder="Medium" />
 * <Input size="lg" placeholder="Large" />
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant,
      size = "md",
      error,
      success,
      fullWidth = true,
      iconLeft: IconLeft,
      iconRight: IconRight,
      helperText,
      showCount,
      className,
      maxLength,
      value,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState("");
    const currentValue = value !== undefined ? value : internalValue;
    const currentLength = String(currentValue || "").length;

    // Determine if error/success icons should show
    const hasError = Boolean(error);
    const hasSuccess = success && !hasError;

    // Auto-show error/success icon if no right icon provided
    const showErrorIcon = hasError && !IconRight;
    const showSuccessIcon = hasSuccess && !IconRight;

    const FinalIconRight = showErrorIcon ? AlertCircle : showSuccessIcon ? CheckCircle : IconRight;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) {
        setInternalValue(e.target.value);
      }
      props.onChange?.(e);
    };

    return (
      <div className={inputContainerVariants({ fullWidth })}>
        {/* Input container */}
        <div className="relative">
          {/* Left icon */}
          {IconLeft && (
            <IconLeft
              className={cn(
                inputIconVariants({
                  position: "left",
                  size,
                  error: hasError,
                  success: hasSuccess,
                }),
              )}
            />
          )}

          {/* Input field */}
          <input
            ref={ref}
            value={value}
            maxLength={maxLength}
            className={cn(
              inputVariants({
                variant,
                size,
                error: hasError,
                success: hasSuccess,
                fullWidth,
                hasIconLeft: Boolean(IconLeft),
                hasIconRight: Boolean(FinalIconRight),
              }),
              className,
            )}
            onChange={handleChange}
            {...props}
          />

          {/* Right icon */}
          {FinalIconRight && (
            <FinalIconRight
              className={cn(
                inputIconVariants({
                  position: "right",
                  size,
                  error: hasError && showErrorIcon,
                  success: hasSuccess && showSuccessIcon,
                }),
              )}
            />
          )}
        </div>

        {/* Helper text, error message, or character count */}
        {(helperText || error || showCount) && (
          <div className="flex justify-between items-start gap-2 mt-1">
            {/* Helper text or error message */}
            {(helperText || error) && (
              <span
                className={cn(
                  helperTextVariants({
                    error: hasError,
                    success: hasSuccess,
                  }),
                )}
              >
                {typeof error === "string" ? error : helperText}
              </span>
            )}

            {/* Character count */}
            {showCount && maxLength && (
              <span className="text-sm text-content-secondary ml-auto whitespace-nowrap">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
