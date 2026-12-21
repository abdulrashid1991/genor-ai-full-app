import { forwardRef, useState, useRef } from "react";
import { twMerge } from "tailwind-merge";
import { otpContainerVariants, otpInputVariants } from "./otp-input.variants";
import type { OTPInputProps } from "./otp-input.types";

export const OTPInput = forwardRef<HTMLDivElement, OTPInputProps>(
  (
    {
      length = 6,
      value: controlledValue,
      defaultValue = "",
      onChange,
      onComplete,
      disabled = false,
      type = "text",
      error = false,
      className,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState(
      defaultValue.padEnd(length, "").slice(0, length).split(""),
    );
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const values =
      controlledValue !== undefined
        ? controlledValue.padEnd(length, "").slice(0, length).split("")
        : internalValue;

    const handleChange = (index: number, digit: string) => {
      if (disabled) return;

      const newValue = [...values];
      newValue[index] = digit.slice(-1);

      const newOTP = newValue.join("");
      if (controlledValue === undefined) setInternalValue(newValue);
      onChange?.(newOTP);

      if (digit && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      if (newOTP.length === length && !newOTP.includes("")) {
        onComplete?.(newOTP);
      }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !values[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pastedData = e.clipboardData.getData("text").slice(0, length);
      const newValue = pastedData.padEnd(length, "").split("");

      if (controlledValue === undefined) setInternalValue(newValue);
      onChange?.(pastedData);

      if (pastedData.length === length) {
        onComplete?.(pastedData);
        inputRefs.current[length - 1]?.focus();
      } else {
        inputRefs.current[Math.min(pastedData.length, length - 1)]?.focus();
      }
    };

    return (
      <div ref={ref} className={twMerge(otpContainerVariants(), className)} {...props}>
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type={type}
            inputMode="numeric"
            maxLength={1}
            value={values[index] || ""}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={otpInputVariants({ error, disabled })}
            aria-label={`Digit ${index + 1} of ${length}`}
          />
        ))}
      </div>
    );
  },
);

OTPInput.displayName = "OTPInput";
