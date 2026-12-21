import { forwardRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  colorPickerContainerVariants,
  colorInputVariants,
  colorPresetsVariants,
  colorPresetVariants,
} from "./color-picker.variants";
import type { ColorPickerProps } from "./color-picker.types";

const DEFAULT_PRESETS = [
  "#000000", "#ffffff", "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#3b82f6", "#8b5cf6", "#ec4899", "#64748b", "#14b8a6", "#f59e0b",
];

export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      value: controlledValue,
      defaultValue = "#000000",
      onChange,
      disabled = false,
      showPresets = true,
      presets = DEFAULT_PRESETS,
      className,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const value = controlledValue !== undefined ? controlledValue : internalValue;

    const handleChange = (newColor: string) => {
      if (disabled) return;
      if (controlledValue === undefined) setInternalValue(newColor);
      onChange?.(newColor);
    };

    return (
      <div
        ref={ref}
        className={twMerge(colorPickerContainerVariants(), className)}
        {...props}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          disabled={disabled}
          className={colorInputVariants()}
          style={{ backgroundColor: value }}
        />
        
        {showPresets && (
          <div className={colorPresetsVariants()}>
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleChange(preset)}
                disabled={disabled}
                className={colorPresetVariants()}
                style={{
                  backgroundColor: preset,
                  borderColor: value === preset ? "#000" : "transparent",
                }}
                aria-label={`Select color ${preset}`}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);

ColorPicker.displayName = "ColorPicker";
