import type { HTMLAttributes, ReactNode } from "react";

export interface CommandProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Command children
   */
  children: ReactNode;
  
  /**
   * Open state (controlled)
   */
  open?: boolean;
  
  /**
   * Default open state (uncontrolled)
   */
  defaultOpen?: boolean;
  
  /**
   * Callback when open state changes
   */
  onOpenChange?: (open: boolean) => void;
  
  /**
   * Keyboard shortcut to open (e.g., "cmd+k")
   * @default "cmd+k"
   */
  shortcut?: string;
}

export interface CommandInputProps extends HTMLAttributes<HTMLInputElement> {
  /**
   * Placeholder text
   */
  placeholder?: string;
  
  /**
   * Search value
   */
  value?: string;
  
  /**
   * Callback when search changes
   */
  onValueChange?: (value: string) => void;
}

export interface CommandListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * List children
   */
  children: ReactNode;
}

export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Group heading
   */
  heading?: string;
  
  /**
   * Group children
   */
  children: ReactNode;
}

export interface CommandItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Item children
   */
  children: ReactNode;
  
  /**
   * Item icon
   */
  icon?: ReactNode;
  
  /**
   * Shortcut text
   */
  shortcut?: string;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Callback when item is selected
   */
  onSelect?: () => void;
}

export interface CommandEmptyProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Empty state content
   */
  children: ReactNode;
}
