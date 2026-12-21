import { forwardRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  phoneInputContainerVariants,
  phoneInputWrapperVariants,
  countryCodeVariants,
  phoneInputFieldVariants,
} from "./phone-input.variants";
import type { PhoneInputProps } from "./phone-input.types";

export const PhoneInput = forwardRef<HTMLDivElement, PhoneInputProps>(
  (
    {
      value: controlledValue,
      defaultValue = "",
      onChange,
      countryCode = "+1",
      disabled = false,
      error,
      placeholder = "(555) 123-4567",
      className,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const value = controlledValue !== undefined ? controlledValue : internalValue;

    const formatPhoneNumber = (input: string) => {
      const cleaned = input.replace(/\D/g, "");
      const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
      
      if (match) {
        const parts = [match[1], match[2], match[3]].filter(Boolean);
        if (parts.length === 0) return "";
        if (parts.length === 1) return parts[0];
        if (parts.length === 2) return `(${parts[0]}) ${parts[1]}`;
        return `(${parts[0]}) ${parts[1]}-${parts[2]}`;
      }
      return input;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = formatPhoneNumber(e.target.value);
      if (controlledValue === undefined) setInternalValue(formatted);
      onChange?.(formatted);
    };

    return (
      <div
        ref={ref}
        className={twMerge(phoneInputContainerVariants(), className)}
        {...props}
      >
        <div className={phoneInputWrapperVariants()}>
          <div className={countryCodeVariants()}>{countryCode}</div>
          <input
            type="tel"
            value={value}
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholder}
            className={phoneInputFieldVariants()}
          />
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";
