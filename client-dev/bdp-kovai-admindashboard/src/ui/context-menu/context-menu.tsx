import { useState, useEffect, useRef, forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import {
  contextMenuContentVariants,
  contextMenuItemVariants,
  contextMenuSeparatorVariants,
  contextMenuLabelVariants,
  contextMenuShortcutVariants,
} from "./context-menu.variants";
import type {
  ContextMenuProps,
  ContextMenuItemProps,
  ContextMenuSeparatorProps,
  ContextMenuLabelProps,
} from "./context-menu.types";

export function ContextMenu({ trigger, children }: ContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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
    <>
      <div onContextMenu={handleContextMenu}>{trigger}</div>
      {isOpen && (
        <div
          ref={menuRef}
          className={contextMenuContentVariants()}
          style={{ left: position.x, top: position.y }}
          role="menu"
        >
          {children}
        </div>
      )}
    </>
  );
}

ContextMenu.displayName = "ContextMenu";

export const ContextMenuItem = forwardRef<HTMLDivElement, ContextMenuItemProps>(
  (
    {
      children,
      icon,
      shortcut,
      disabled = false,
      destructive = false,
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
        className={twMerge(contextMenuItemVariants({ disabled, destructive }), className)}
        onClick={handleClick}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="flex-1">{children}</span>
        {shortcut && <kbd className={contextMenuShortcutVariants()}>{shortcut}</kbd>}
      </div>
    );
  }
);

ContextMenuItem.displayName = "ContextMenuItem";

export const ContextMenuSeparator = forwardRef<HTMLDivElement, ContextMenuSeparatorProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="separator"
        className={twMerge(contextMenuSeparatorVariants(), className)}
        {...props}
      />
    );
  }
);

ContextMenuSeparator.displayName = "ContextMenuSeparator";

export const ContextMenuLabel = forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(contextMenuLabelVariants(), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ContextMenuLabel.displayName = "ContextMenuLabel";
