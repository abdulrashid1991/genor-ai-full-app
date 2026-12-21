import type { HTMLAttributes, ReactNode } from "react";

export interface PopoverProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Popover trigger element
   */
  trigger: ReactNode;
  
  /**
   * Popover content
   */
  children: ReactNode;
  
  /**
   * Popover placement
   * @default "bottom"
   */
  placement?: "top" | "bottom" | "left" | "right";
  
  /**
   * Show arrow
   * @default true
   */
  showArrow?: boolean;
  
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
   * Close on outside click
   * @default true
   */
  closeOnOutsideClick?: boolean;
}
