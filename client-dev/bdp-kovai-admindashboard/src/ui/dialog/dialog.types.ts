import type { HTMLAttributes, ReactNode } from "react";

export interface DialogProps extends HTMLAttributes<HTMLDialogElement> {
  /**
   * Dialog open state (controlled)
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
   * Dialog children
   */
  children: ReactNode;

  /**
   * Dialog size
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "xl" | "full";

  /**
   * Show close button
   * @default true
   */
  showClose?: boolean;

  /**
   * Close on backdrop click
   * @default true
   */
  closeOnBackdropClick?: boolean;

  /**
   * Close on Escape key
   * @default true
   */
  closeOnEscape?: boolean;
}

export interface DialogHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Dialog title
   */
  title?: ReactNode;

  /**
   * Dialog description
   */
  description?: ReactNode;

  /**
   * Header children (overrides title/description)
   */
  children?: ReactNode;
}

export interface DialogBodyProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Body content
   */
  children: ReactNode;
}

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Footer content
   */
  children: ReactNode;

  /**
   * Footer alignment
   * @default "end"
   */
  align?: "start" | "center" | "end" | "between";
}
