import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { Label } from "../label";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import type { RadioProps, RadioGroupProps } from "./radio.types";
import {
  radioContainerVariants,
  radioVariants,
  radioLabelVariants,
  radioDotSizeMap,
  radioGroupVariants,
} from "./radio.variants";

/**
 * Radio Component
 *
 * Single radio button with optional label.
 *
 * @example
 * ```tsx
 * <Radio
 *   name="theme"
 *   value="light"
 *   checked={theme === "light"}
 *   onChange={(e) => setTheme(e.target.value)}
 *   label="Light Mode"
 * />
 * ```
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      size = "md",
      error,
      label,
      helperText,
      checked,
      disabled,
      className,
      id,
      value,
      ...props
    },
    ref
  ) => {
    const radioElement = (
      <div className="relative inline-flex items-center justify-center">
        <input
          ref={ref}
          type="radio"
          checked={checked}
          disabled={disabled}
          value={value}
          className={twMerge(radioVariants({ size, error, checked }), className)}
          id={id}
          {...props}
        />
        {/* Inner dot when checked */}
        {checked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={twMerge(radioDotSizeMap[size], "rounded-full bg-brand")} />
          </div>
        )}
      </div>
    );

    // Without label, return just the radio
    if (!label) {
      return (
        <div className="inline-flex flex-col gap-1">
          {radioElement}
          {helperText && <FormHelper size={size}>{helperText}</FormHelper>}
        </div>
      );
    }

    // With label, return radio + label in container
    return (
      <div className="inline-flex flex-col gap-1">
        <label htmlFor={id} className={radioContainerVariants({ disabled })}>
          {radioElement}
          <div className="flex flex-col gap-0.5">
            <span className={radioLabelVariants({ size, disabled })}>{label}</span>
            {helperText && (
              <span className="text-xs text-muted-foreground">{helperText}</span>
            )}
          </div>
        </label>
      </div>
    );
  }
);

Radio.displayName = "Radio";

/**
 * RadioGroup Component
 *
 * Groups multiple radio buttons together with shared state.
 *
 * @example
 * ```tsx
 * <RadioGroup
 *   name="theme"
 *   value={theme}
 *   onChange={setTheme}
 *   label="Choose Theme"
 * >
 *   <Radio value="light" label="Light Mode" />
 *   <Radio value="dark" label="Dark Mode" />
 *   <Radio value="system" label="System" />
 * </RadioGroup>
 * ```
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      value,
      onChange,
      name,
      size = "md",
      error,
      disabled,
      label,
      helperText,
      errorMessage,
      direction = "vertical",
      children,
      className,
    },
    ref
  ) => {
    const hasError = error || Boolean(errorMessage);

    // Clone children and inject props
    const enhancedChildren = (children as any[])?.map?.((child: any, index: number) => {
      if (!child || !child.type) return child;

      return {
        ...child,
        props: {
          ...child.props,
          name,
          size: child.props.size || size,
          error: child.props.error !== undefined ? child.props.error : hasError,
          disabled: child.props.disabled !== undefined ? child.props.disabled : disabled,
          checked: child.props.value === value,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            child.props.onChange?.(e);
            onChange?.(child.props.value);
          },
          id: child.props.id || `${name}-${index}`,
        },
      };
    });

    return (
      <div ref={ref} className="flex flex-col gap-2">
        {label && (
          <Label size={size} disabled={disabled}>
            {label}
          </Label>
        )}
        <div className={twMerge(radioGroupVariants({ direction }), className)}>
          {enhancedChildren || children}
        </div>
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";
