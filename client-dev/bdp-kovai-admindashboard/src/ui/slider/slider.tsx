import { forwardRef, useState, useRef, useEffect } from "react";
import { twMerge } from "tailwind-merge";
import {
  sliderContainerVariants,
  sliderTrackVariants,
  sliderRangeVariants,
  sliderThumbVariants,
  sliderLabelVariants,
} from "./slider.variants";
import type { SliderProps } from "./slider.types";

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      value: controlledValue,
      defaultValue = 0,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      showLabel = false,
      size = "md",
      className,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const trackRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const value = controlledValue !== undefined ? controlledValue : internalValue;
    const isRange = Array.isArray(value);

    const updateValue = (clientX: number) => {
      if (!trackRef.current || disabled) return;

      const rect = trackRef.current.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const rawValue = min + percent * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      const clampedValue = Math.max(min, Math.min(max, steppedValue));

      if (isRange) {
        const [low, high] = value as [number, number];
        const distToLow = Math.abs(clampedValue - low);
        const distToHigh = Math.abs(clampedValue - high);
        const newValue: [number, number] =
          distToLow < distToHigh ? [clampedValue, high] : [low, clampedValue];
        if (controlledValue === undefined) setInternalValue(newValue);
        onChange?.(newValue);
      } else {
        if (controlledValue === undefined) setInternalValue(clampedValue);
        onChange?.(clampedValue);
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (disabled) return;
      setIsDragging(true);
      updateValue(e.clientX);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      updateValue(e.clientX);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    useEffect(() => {
      if (isDragging) {
        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
        return () => {
          document.removeEventListener("mousemove", handleMouseMove);
          document.removeEventListener("mouseup", handleMouseUp);
        };
      }
    }, [isDragging]);

    const getPercent = (val: number) => ((val - min) / (max - min)) * 100;

    const renderThumb = (val: number, index?: number) => (
      <div
        key={index}
        className={sliderThumbVariants({ size, disabled })}
        style={{ left: `${getPercent(val)}%` }}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={val}
        tabIndex={disabled ? -1 : 0}
      >
        {showLabel && <div className={sliderLabelVariants()}>{val}</div>}
      </div>
    );

    return (
      <div ref={ref} className={twMerge(sliderContainerVariants(), className)} {...props}>
        <div
          ref={trackRef}
          className={sliderTrackVariants({ size, disabled })}
          onMouseDown={handleMouseDown}
        >
          {isRange ? (
            <>
              <div
                className={sliderRangeVariants()}
                style={{
                  left: `${getPercent((value as [number, number])[0])}%`,
                  right: `${100 - getPercent((value as [number, number])[1])}%`,
                }}
              />
              {renderThumb((value as [number, number])[0], 0)}
              {renderThumb((value as [number, number])[1], 1)}
            </>
          ) : (
            <>
              <div
                className={sliderRangeVariants()}
                style={{ width: `${getPercent(value as number)}%` }}
              />
              {renderThumb(value as number)}
            </>
          )}
        </div>
      </div>
    );
  },
);

Slider.displayName = "Slider";
