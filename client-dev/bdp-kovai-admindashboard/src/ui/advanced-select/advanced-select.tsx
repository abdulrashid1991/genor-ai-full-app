import { forwardRef } from "react";
import ReactSelect from "react-select";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import type { AdvancedSelectProps } from "./advanced-select.types";
import { createSelectStyles } from "./advanced-select.variants";

/**
 * AdvancedSelect Component
 *
 * Advanced select with search, multi-select, and async support using react-select.
 *
 * @example
 * ```tsx
 * <AdvancedSelect
 *   options={[
 *     { label: "Option 1", value: "1" },
 *     { label: "Option 2", value: "2" },
 *   ]}
 *   value={selectedOption}
 *   onChange={setSelectedOption}
 *   placeholder="Search and select..."
 * />
 * ```
 *
 * @example Multi-select
 * ```tsx
 * <AdvancedSelect
 *   isMulti
 *   options={options}
 *   value={selectedOptions}
 *   onChange={setSelectedOptions}
 * />
 * ```
 */
export const AdvancedSelect = forwardRef<any, AdvancedSelectProps>(
  (
    {
      size = "md",
      error,
      success,
      fullWidth,
      helperText,
      isSearchable = true,
      isClearable = true,
      placeholder = "Select...",
      ...props
    },
    ref,
  ) => {
    const hasError = Boolean(error);
    const errorMessage = typeof error === "string" ? error : undefined;

    const customStyles = createSelectStyles(size, hasError, Boolean(success));

    return (
      <div className={fullWidth ? "w-full" : "inline-block"}>
        <ReactSelect
          ref={ref}
          isSearchable={isSearchable}
          isClearable={isClearable}
          placeholder={placeholder}
          styles={customStyles}
          classNamePrefix="react-select"
          {...(props as any)}
        />
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  },
);

AdvancedSelect.displayName = "AdvancedSelect";
