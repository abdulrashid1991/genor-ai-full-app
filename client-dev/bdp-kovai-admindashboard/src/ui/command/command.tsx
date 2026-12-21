import { forwardRef, useState, useEffect } from "react";
import { twMerge } from "tailwind-merge";
import { Search } from "lucide-react";
import {
  commandDialogVariants,
  commandContainerVariants,
  commandInputVariants,
  commandListVariants,
  commandGroupVariants,
  commandGroupHeadingVariants,
  commandItemVariants,
  commandEmptyVariants,
  commandShortcutVariants,
} from "./command.variants";
import type {
  CommandProps,
  CommandInputProps,
  CommandListProps,
  CommandGroupProps,
  CommandItemProps,
  CommandEmptyProps,
} from "./command.types";

export const Command = forwardRef<HTMLDivElement, CommandProps>(
  (
    {
      children,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      shortcut = "cmd+k",
      className,
      ...props
    },
    ref,
  ) => {
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

    const handleClose = () => {
      if (controlledOpen === undefined) setInternalOpen(false);
      onOpenChange?.(false);
    };

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
        const key = shortcut.toLowerCase().split("+")[1];
        const modifier = shortcut.toLowerCase().includes("cmd")
          ? isMac
            ? e.metaKey
            : e.ctrlKey
          : e.ctrlKey;

        if (modifier && e.key.toLowerCase() === key) {
          e.preventDefault();
          if (controlledOpen === undefined) setInternalOpen(!isOpen);
          onOpenChange?.(!isOpen);
        }

        if (e.key === "Escape" && isOpen) {
          handleClose();
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, shortcut]);

    if (!isOpen) return null;

    return (
      <div className={commandDialogVariants()} onClick={handleClose}>
        <div
          ref={ref}
          className={twMerge(commandContainerVariants(), className)}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {children}
        </div>
      </div>
    );
  },
);

Command.displayName = "Command";

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(
  ({ placeholder = "Search...", value, onValueChange, className, ...props }, ref) => {
    return (
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onValueChange?.(e.target.value)}
          placeholder={placeholder}
          className={twMerge(commandInputVariants(), "pl-11", className)}
          {...props}
        />
      </div>
    );
  },
);

CommandInput.displayName = "CommandInput";

export const CommandList = forwardRef<HTMLDivElement, CommandListProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div ref={ref} className={twMerge(commandListVariants(), className)} {...props}>
        {children}
      </div>
    );
  },
);

CommandList.displayName = "CommandList";

export const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ heading, children, className, ...props }, ref) => {
    return (
      <div ref={ref} className={twMerge(commandGroupVariants(), className)} {...props}>
        {heading && <div className={commandGroupHeadingVariants()}>{heading}</div>}
        {children}
      </div>
    );
  },
);

CommandGroup.displayName = "CommandGroup";

export const CommandItem = forwardRef<HTMLDivElement, CommandItemProps>(
  ({ children, icon, shortcut, disabled = false, onSelect, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(commandItemVariants({ disabled }), className)}
        onClick={() => !disabled && onSelect?.()}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="flex-1">{children}</span>
        {shortcut && <kbd className={commandShortcutVariants()}>{shortcut}</kbd>}
      </div>
    );
  },
);

CommandItem.displayName = "CommandItem";

export const CommandEmpty = forwardRef<HTMLDivElement, CommandEmptyProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div ref={ref} className={twMerge(commandEmptyVariants(), className)} {...props}>
        {children}
      </div>
    );
  },
);

CommandEmpty.displayName = "CommandEmpty";
