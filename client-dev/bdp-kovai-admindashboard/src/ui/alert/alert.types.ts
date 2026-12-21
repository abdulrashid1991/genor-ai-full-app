import type { HTMLAttributes, ReactNode, ComponentType, ReactElement } from "react";
import type { LucideIcon } from "lucide-react";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Alert variant style
   * @default "default"
   */
  variant?: "default" | "success" | "warning" | "error" | "info";

  /**
   * Alert title
   */
  title?: string;

  /**
   * Alert description/content
   */
  children: ReactNode;

  /**
   * Icon component or element to display (optional, auto-selected based on variant if not provided)
   */
  icon?: LucideIcon | ComponentType<any> | ReactElement | null;

  /**
   * Show close button
   * @default false
   */
  closable?: boolean;

  /**
   * Callback when close button is clicked
   */
  onClose?: () => void;
}
