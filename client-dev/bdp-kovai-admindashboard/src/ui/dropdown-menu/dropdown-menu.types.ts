import type { HTMLAttributes, ReactNode } from "react";

export interface DropdownMenuProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Dropdown trigger element
   */
  trigger: ReactNode;
  
  /**
   * Dropdown children (DropdownMenuItem components)
   */
  children: ReactNode;
  
  /**
   * Menu placement
   * @default "bottom-start"
   */
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  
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
}

export interface DropdownMenuItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Item content
   */
  children: ReactNode;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Destructive action styling
   * @default false
   */
  destructive?: boolean;
  
  /**
   * Left icon
   */
  icon?: ReactNode;
  
  /**
   * Click handler
   */
  onSelect?: () => void;
}

export interface DropdownMenuSeparatorProps extends HTMLAttributes<HTMLDivElement> {}

export interface DropdownMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Label content
   */
  children: ReactNode;
}
