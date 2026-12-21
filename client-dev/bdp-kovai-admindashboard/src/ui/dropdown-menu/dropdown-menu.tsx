import { useState, useRef, useEffect, forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import {
  dropdownMenuContentVariants,
  dropdownMenuItemVariants,
  dropdownMenuSeparatorVariants,
  dropdownMenuLabelVariants,
} from "./dropdown-menu.variants";
import type {
  DropdownMenuProps,
  DropdownMenuItemProps,
  DropdownMenuSeparatorProps,
  DropdownMenuLabelProps,
} from "./dropdown-menu.types";

export function DropdownMenu({
  trigger,
  children,
  placement = "bottom-start",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const menuRef = useRef<HTMLDivElement>(null);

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
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative inline-block">
      <div onClick={handleToggle} className="cursor-pointer">
        {trigger}
      </div>
      {isOpen && (
        <div
          className={twMerge(
            dropdownMenuContentVariants({ placement }),
            className
          )}
          role="menu"
          aria-orientation="vertical"
          {...props}
        >
          {children}
        </div>
      )}
    </div>
  );
}

DropdownMenu.displayName = "DropdownMenu";

export const DropdownMenuItem = forwardRef<
  HTMLDivElement,
  DropdownMenuItemProps
>(
  (
    {
      children,
      disabled = false,
      destructive = false,
      icon,
      onSelect,
      className,
      ...props
    },
    ref
  ) => {
    const handleClick = () => {
      if (!disabled) {
        onSelect?.();
      }
    };

    return (
      <div
        ref={ref}
        role="menuitem"
        tabIndex={disabled ? -1 : 0}
        className={twMerge(
          dropdownMenuItemVariants({ disabled, destructive }),
          className
        )}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        }}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="flex-1">{children}</span>
      </div>
    );
  }
);

DropdownMenuItem.displayName = "DropdownMenuItem";

export const DropdownMenuSeparator = forwardRef<
  HTMLDivElement,
  DropdownMenuSeparatorProps
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      role="separator"
      className={twMerge(dropdownMenuSeparatorVariants(), className)}
      {...props}
    />
  );
});

DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

export const DropdownMenuLabel = forwardRef<
  HTMLDivElement,
  DropdownMenuLabelProps
>(({ children, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={twMerge(dropdownMenuLabelVariants(), className)}
      {...props}
    >
      {children}
    </div>
  );
});

DropdownMenuLabel.displayName = "DropdownMenuLabel";
