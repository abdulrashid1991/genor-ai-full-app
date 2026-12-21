import { useState, useRef, useEffect } from "react";
import { twMerge } from "tailwind-merge";
import {
  tooltipContentVariants,
  tooltipArrowVariants,
} from "./tooltip.variants";
import type { TooltipProps } from "./tooltip.types";

export function Tooltip({
  children,
  content,
  placement = "top",
  delay = 200,
  disabled = false,
  className,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showTooltip = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      {isVisible && content && (
        <div
          role="tooltip"
          className={twMerge(
            tooltipContentVariants({ placement }),
            className
          )}
        >
          {content}
          <div className={tooltipArrowVariants({ placement })} />
        </div>
      )}
    </div>
  );
}

Tooltip.displayName = "Tooltip";
