import { forwardRef, isValidElement } from "react";
import type { LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { alertVariants, alertCloseButtonVariants } from "./alert.variants";
import type { AlertProps } from "./alert.types";

const defaultIcons: Record<
  "default" | "success" | "warning" | "error" | "info",
  LucideIcon | null
> = {
  default: null,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    { variant = "default", title, children, icon, closable = false, onClose, className, ...props },
    ref,
  ) => {
    // Handle icon: could be a component, a rendered element, or null
    const getIcon = () => {
      // If icon is explicitly provided
      if (icon !== undefined) {
        // If it's already a rendered element, return it
        if (isValidElement(icon)) return icon;
        // If it's null, return null
        if (icon === null) return null;
        // If it's a component, render it
        const IconComp = icon as LucideIcon;
        return <IconComp />;
      }

      // Otherwise, use default icon based on variant
      const DefaultIcon = defaultIcons[variant];
      return DefaultIcon ? <DefaultIcon /> : null;
    };

    return (
      <div
        ref={ref}
        role="alert"
        className={twMerge(alertVariants({ variant }), className)}
        {...props}
      >
        {getIcon()}
        <div className="flex-1">
          {title && <div className="font-semibold mb-1 text-sm">{title}</div>}
          <div className="text-sm">{children}</div>
        </div>
        {closable && (
          <button
            type="button"
            onClick={onClose}
            className={alertCloseButtonVariants({ variant })}
            aria-label="Close alert"
          >
            <X />
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = "Alert";
