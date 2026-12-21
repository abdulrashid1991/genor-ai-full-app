import { useState, useRef, useEffect } from "react";
import { twMerge } from "tailwind-merge";
import {
  popoverContentVariants,
  popoverArrowVariants,
} from "./popover.variants";
import type { PopoverProps } from "./popover.types";

export function Popover({
  trigger,
  children,
  placement = "bottom",
  showArrow = true,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  closeOnOutsideClick = true,
  className,
  ...props
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const popoverRef = useRef<HTMLDivElement>(null);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const handleToggle = () => {
    const newOpen = !isOpen;
    if (controlledOpen === undefined) {
      setInternalOpen(newOpen);
    }
    onOpenChange?.(newOpen);
  };

  const handleClose = () => {
    if (controlledOpen === undefined) {
      setInternalOpen(false);
    }
    onOpenChange?.(false);
  };

  useEffect(() => {
    if (!closeOnOutsideClick || !isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, closeOnOutsideClick]);

  return (
    <div ref={popoverRef} className="relative inline-block">
      <div onClick={handleToggle} className="cursor-pointer">
        {trigger}
      </div>
      {isOpen && (
        <div
          className={twMerge(
            popoverContentVariants({ placement }),
            className
          )}
          role="dialog"
          aria-modal="false"
          {...props}
        >
          {children}
          {showArrow && (
            <div className={popoverArrowVariants({ placement })} />
          )}
        </div>
      )}
    </div>
  );
}

Popover.displayName = "Popover";
