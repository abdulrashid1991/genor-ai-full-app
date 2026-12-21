import type { HTMLAttributes, ReactNode } from "react";

export interface ContextMenuProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Trigger element (element that opens context menu on right-click)
   */
  trigger: ReactNode;
  
  /**
   * Context menu children (ContextMenuItem components)
   */
  children: ReactNode;
}

export interface ContextMenuItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Item content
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
   * Destructive action styling
   * @default false
   */
  destructive?: boolean;
  
  /**
   * Callback when item is selected
   */
  onSelect?: () => void;
}

export interface ContextMenuSeparatorProps extends HTMLAttributes<HTMLDivElement> {}

export interface ContextMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Label content
   */
  children: ReactNode;
}
