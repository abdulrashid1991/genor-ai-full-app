import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import type { SwitchProps } from "./switch.types";
import {
  switchContainerVariants,
  switchTrackVariants,
  switchThumbVariants,
  switchLabelVariants,
} from "./switch.variants";

/**
 * Switch Component
 *
 * Toggle switch for boolean values with smooth animation.
 *
 * @example
 * ```tsx
 * <Switch
 *   checked={isEnabled}
 *   onChange={(e) => setIsEnabled(e.target.checked)}
 *   label="Enable notifications"
 * />
 * ```
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      size = "md",
      error,
      label,
      labelPosition = "right",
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
    const hasError = error || Boolean(errorMessage);

    const switchElement = (
      <label
        htmlFor={id}
        className={twMerge(
          switchTrackVariants({ size, checked, error: hasError, disabled }),
          className
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className="sr-only"
          id={id}
          {...props}
        />
        <span className={switchThumbVariants({ size, checked })} />
      </label>
    );

    // Without label, return just the switch
    if (!label) {
      return (
        <div className="inline-flex flex-col gap-1">
          {switchElement}
          {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
          {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
        </div>
      );
    }

    // With label, return switch + label in container
    const labelElement = (
      <div className="flex flex-col gap-0.5">
        <span className={switchLabelVariants({ size, disabled })}>{label}</span>
      </div>
    );

    return (
      <div className="inline-flex flex-col gap-1">
        <div className={switchContainerVariants({ disabled })}>
          {labelPosition === "left" && labelElement}
          {switchElement}
          {labelPosition === "right" && labelElement}
        </div>
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  }
);

Switch.displayName = "Switch";
