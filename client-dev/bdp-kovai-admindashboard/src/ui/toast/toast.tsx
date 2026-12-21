import { toast as reactToast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./toast.css"; // Custom styles
import type { ToastConfig } from "./toast.types";

/**
 * Default toast configuration
 */
const defaultConfig: ToastConfig = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

/**
 * Toast utility functions
 */
export const toast = {
  /**
   * Show success toast
   */
  success: (message: string, config?: ToastConfig) => {
    reactToast.success(message, { ...defaultConfig, ...config });
  },

  /**
   * Show error toast
   */
  error: (message: string, config?: ToastConfig) => {
    reactToast.error(message, { ...defaultConfig, ...config });
  },

  /**
   * Show warning toast
   */
  warning: (message: string, config?: ToastConfig) => {
    reactToast.warning(message, { ...defaultConfig, ...config });
  },

  /**
   * Show info toast
   */
  info: (message: string, config?: ToastConfig) => {
    reactToast.info(message, { ...defaultConfig, ...config });
  },

  /**
   * Show default toast
   */
  default: (message: string, config?: ToastConfig) => {
    reactToast(message, { ...defaultConfig, ...config });
  },

  /**
   * Dismiss specific toast by ID
   */
  dismiss: (toastId?: string | number) => {
    reactToast.dismiss(toastId);
  },

  /**
   * Dismiss all toasts
   */
  dismissAll: () => {
    reactToast.dismiss();
  },
};

/**
 * ToastProvider Component
 *
 * Add this to your app root to enable toasts.
 *
 * @example
 * ```tsx
 * // In App.tsx or main layout
 * import { ToastProvider } from "@app/ui";
 *
 * function App() {
 *   return (
 *     <>
 *       <YourApp />
 *       <ToastProvider />
 *     </>
 *   );
 * }
 * ```
 */
export const ToastProvider = ({ config }: { config?: ToastConfig }) => {
  return <ToastContainer {...defaultConfig} {...config} />;
};

/**
 * Usage examples:
 *
 * @example Basic usage
 * ```tsx
 * import { toast } from "@app/ui";
 *
 * toast.success("Profile updated!");
 * toast.error("Something went wrong");
 * toast.warning("Please verify your email");
 * toast.info("New message received");
 * ```
 *
 * @example Custom config
 * ```tsx
 * toast.success("Saved!", {
 *   position: "bottom-center",
 *   autoClose: 3000,
 * });
 * ```
 */
