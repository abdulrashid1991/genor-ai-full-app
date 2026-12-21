import type { HTMLAttributes, ReactNode } from "react";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Icon element
   */
  icon?: ReactNode;
  
  /**
   * Title text
   */
  title?: string;
  
  /**
   * Description text
   */
  description?: string;
  
  /**
   * Action button or element
   */
  action?: ReactNode;
  
  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}
