import { forwardRef } from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { twMerge } from "tailwind-merge";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import type { DatePickerProps } from "./datepicker.types";
import { datePickerInputVariants, datePickerContainerVariants } from "./datepicker.variants";
import "./datepicker.css"; // Custom styles

/**
 * DatePicker Component
 *
 * Date/time picker using react-datepicker with our design system.
 *
 * @example
 * ```tsx
 * <DatePicker
 *   selected={startDate}
 *   onChange={(date) => setStartDate(date)}
 *   placeholderText="Select start date"
 * />
 * ```
 *
 * @example With time
 * ```tsx
 * <DatePicker
 *   selected={appointment}
 *   onChange={(date) => setAppointment(date)}
 *   showTimeSelect
 *   dateFormat="MM/dd/yyyy h:mm aa"
 * />
 * ```
 */
export const DatePicker = forwardRef<ReactDatePicker, DatePickerProps>(
  (
    {
      size = "md",
      error,
      success,
      fullWidth,
      helperText,
      dateFormat = "MM/dd/yyyy",
      placeholderText = "Select date...",
      className,
      ...props
    },
    ref
  ) => {
    const hasError = Boolean(error);
    const errorMessage = typeof error === "string" ? error : undefined;

    return (
      <div className={datePickerContainerVariants({ fullWidth })}>
        <ReactDatePicker
          ref={ref}
          dateFormat={dateFormat}
          placeholderText={placeholderText}
          className={twMerge(
            datePickerInputVariants({ size, error: hasError, success, fullWidth }),
            className
          )}
          wrapperClassName={fullWidth ? "w-full" : ""}
          {...props}
        />
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  }
);

DatePicker.displayName = "DatePicker";
