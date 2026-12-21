import { forwardRef } from "react";
import ReactSwitch from "react-switch";
import { FormHelper } from "../form-helper";
import { FormError } from "../form-error";
import { Text } from "../text";
import type { AdvancedSwitchProps } from "./advanced-switch.types";
import { switchSizeConfig, getSwitchColors } from "./advanced-switch.variants";

/**
 * AdvancedSwitch Component
 *
 * Toggle switch using react-switch with enhanced customization.
 *
 * @example
 * ```tsx
 * <AdvancedSwitch
 *   checked={isEnabled}
 *   onChange={setIsEnabled}
 *   label="Enable notifications"
 * />
 * ```
 *
 * @example With icons
 * ```tsx
 * <AdvancedSwitch
 *   checked={isDarkMode}
 *   onChange={setIsDarkMode}
 *   label="Dark Mode"
 *   showIcons
 * />
 * ```
 */
export const AdvancedSwitch = forwardRef<ReactSwitch, AdvancedSwitchProps>(
  (
    {
      size = "md",
      error,
      label,
      labelPosition = "right",
      helperText,
      errorMessage,
      showIcons = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const hasError = Boolean(error) || Boolean(errorMessage);
    const sizeConfig = switchSizeConfig[size];
    const colors = getSwitchColors(hasError);

    const switchElement = (
      <ReactSwitch
        ref={ref}
        disabled={disabled}
        width={sizeConfig.width}
        height={sizeConfig.height}
        handleDiameter={sizeConfig.handleDiameter}
        onColor={colors.onColor}
        offColor={colors.offColor}
        onHandleColor={colors.onHandleColor}
        offHandleColor={colors.offHandleColor}
        checkedIcon={showIcons}
        uncheckedIcon={showIcons}
        {...props}
      />
    );

    // Without label
    if (!label) {
      return (
        <div className="inline-flex flex-col gap-1">
          {switchElement}
          {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
          {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
        </div>
      );
    }

    // With label
    const labelElement = (
      <Text
        variant={size === "sm" ? "bodySmall" : size === "lg" ? "bodyLarge" : "body"}
        className={disabled ? "text-foreground/40" : ""}
      >
        {label}
      </Text>
    );

    return (
      <div className="inline-flex flex-col gap-1">
        <label
          className={`inline-flex items-center gap-2 ${
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
          }`}
        >
          {labelPosition === "left" && labelElement}
          {switchElement}
          {labelPosition === "right" && labelElement}
        </label>
        {hasError && errorMessage && <FormError size={size}>{errorMessage}</FormError>}
        {!hasError && helperText && <FormHelper size={size}>{helperText}</FormHelper>}
      </div>
    );
  }
);

AdvancedSwitch.displayName = "AdvancedSwitch";
