import type { ToastOptions, ToastPosition } from "react-toastify";

/**
 * Toast Type
 */
export type ToastType = "success" | "error" | "warning" | "info" | "default";

/**
 * Toast Configuration
 */
export interface ToastConfig extends ToastOptions {
  /**
   * Toast position
   * @default "top-right"
   */
  position?: ToastPosition;

  /**
   * Auto close duration (ms)
   * @default 5000
   */
  autoClose?: number | false;

  /**
   * Hide progress bar
   * @default false
   */
  hideProgressBar?: boolean;

  /**
   * Close on click
   * @default true
   */
  closeOnClick?: boolean;

  /**
   * Pause on hover
   * @default true
   */
  pauseOnHover?: boolean;

  /**
   * Draggable
   * @default true
   */
  draggable?: boolean;
}
