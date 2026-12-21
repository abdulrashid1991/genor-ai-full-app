import { forwardRef, useEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";
import { Check, Minus } from "lucide-react";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import type { CheckboxProps } from "./checkbox.types";
import {
  checkboxContainerVariants,
  checkboxVariants,
  checkboxLabelVariants,
  checkboxIconSizeMap,
} from "./checkbox.variants";

/**
 * Checkbox Component
 *
 * Accessible checkbox with label, helper text, and indeterminate state.
 *
 * @example
 * ```tsx
 * <Checkbox
 *   checked={isChecked}
 *   onChange={(e) => setIsChecked(e.target.checked)}
 *   label="Accept terms and conditions"
 * />
 * ```
 *
 * @example Indeterminate state
 * ```tsx
 * <Checkbox
 *   indeterminate={someChecked && !allChecked}
 *   checked={allChecked}
 *   label="Select all"
 * />
 * ```
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size = "md",
      error,
      indeterminate,
      label,
      helperText,
      errorMessage,
      checked,
      disabled,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const checkboxRef = (ref as any) || internalRef;

    // Handle indeterminate state
    useEffect(() => {
      if (checkboxRef.current) {
        checkboxRef.current.indeterminate = indeterminate || false;
      }
    }, [indeterminate, checkboxRef]);

    const hasError = error || Boolean(errorMessage);
    const showCheck = checked && !indeterminate;
    const showMinus = indeterminate;

    const checkboxElement = (
      <div className="relative inline-flex items-center justify-center">
        <input
          ref={checkboxRef}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className={twMerge(
            checkboxVariants({ size, error: hasError, checked: checked || indeterminate }),
            className
          )}
          id={id}
          {...props}
        />
        {/* Check or Minus Icon */}
        {(showCheck || showMinus) && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {showCheck && <Check className={twMerge(checkboxIconSizeMap[size], "text-white")} />}
            {showMinus && <Minus className={twMerge(checkboxIconSizeMap[size], "text-white")} />}
          </div>
        )}
      </div>
    );

    // Without label, return just the checkbox
    if (!label) {
      return (
        <div className="inline-flex flex-col gap-1">
          {checkboxElement}
          {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
          {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
        </div>
      );
    }

    // With label, return checkbox + label in container
    return (
      <div className="inline-flex flex-col gap-1">
        <label
          htmlFor={id}
          className={checkboxContainerVariants({ disabled })}
        >
          {checkboxElement}
          <div className="flex flex-col gap-0.5">
            <span className={checkboxLabelVariants({ size, disabled })}>{label}</span>
          </div>
        </label>
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
