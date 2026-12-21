import { forwardRef, useState, isValidElement } from "react";
import { twMerge } from "tailwind-merge";
import { Star } from "lucide-react";
import { ratingContainerVariants, ratingIconVariants } from "./rating.variants";
import type { RatingProps } from "./rating.types";

export const Rating = forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      value: controlledValue,
      defaultValue = 0,
      onChange,
      max = 5,
      readOnly = false,
      disabled = false,
      size = "md",
      icon,
      className,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [hoverValue, setHoverValue] = useState<number | null>(null);

    const value = controlledValue !== undefined ? controlledValue : internalValue;
    const displayValue = hoverValue !== null ? hoverValue : value;

    const handleClick = (rating: number) => {
      if (readOnly || disabled) return;
      if (controlledValue === undefined) setInternalValue(rating);
      onChange?.(rating);
    };

    const renderIcon = () => {
      // If icon is a rendered element, clone it
      if (isValidElement(icon)) {
        return icon;
      }
      // Otherwise treat it as a component
      const IconComponent = icon || Star;
      return <IconComponent />;
    };

    return (
      <div
        ref={ref}
        className={twMerge(ratingContainerVariants(), className)}
        role="radiogroup"
        aria-label="Rating"
        {...props}
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => handleClick(rating)}
            onMouseEnter={() => !readOnly && !disabled && setHoverValue(rating)}
            onMouseLeave={() => setHoverValue(null)}
            disabled={disabled}
            className={ratingIconVariants({
              size,
              filled: rating <= displayValue,
              readOnly,
              disabled,
            })}
            aria-label={`Rate ${rating} out of ${max}`}
            role="radio"
            aria-checked={rating === value}
          >
            {renderIcon()}
          </button>
        ))}
      </div>
    );
  },
);

Rating.displayName = "Rating";
