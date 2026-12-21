import { useEffect, useRef, forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";
import {
  dialogBackdropVariants,
  dialogContentVariants,
  dialogHeaderVariants,
  dialogTitleVariants,
  dialogDescriptionVariants,
  dialogBodyVariants,
  dialogFooterVariants,
  dialogCloseButtonVariants,
} from "./dialog.variants";
import type {
  DialogProps,
  DialogHeaderProps,
  DialogBodyProps,
  DialogFooterProps,
} from "./dialog.types";

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(
  (
    {
      open,
      defaultOpen = false,
      onOpenChange,
      children,
      size = "md",
      showClose = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      className,
      ...props
    },
    ref
  ) => {
    const internalRef = useRef<HTMLDialogElement>(null);
    const dialogRef = (ref as any) || internalRef;

    const isOpen = open !== undefined ? open : defaultOpen;

    const handleClose = () => {
      onOpenChange?.(false);
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
      if (closeOnBackdropClick && e.target === e.currentTarget) {
        handleClose();
      }
    };

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (isOpen) {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        if (dialog.open) {
          dialog.close();
        }
      }
    }, [isOpen, dialogRef]);

    useEffect(() => {
      if (!closeOnEscape) return;

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          handleClose();
        }
      };

      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }, [closeOnEscape]);

    if (!isOpen) return null;

    return (
      <>
        <div className={dialogBackdropVariants()} />
        <dialog
          ref={dialogRef}
          className={twMerge(
            dialogContentVariants({ size }),
            className
          )}
          onClick={handleBackdropClick}
          {...props}
        >
          {showClose && (
            <button
              type="button"
              onClick={handleClose}
              className={dialogCloseButtonVariants()}
              aria-label="Close dialog"
            >
              <X />
            </button>
          )}
          {children}
        </dialog>
      </>
    );
  }
);

Dialog.displayName = "Dialog";

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ title, description, children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(dialogHeaderVariants(), className)}
        {...props}
      >
        {children ? (
          children
        ) : (
          <>
            {title && <h2 className={dialogTitleVariants()}>{title}</h2>}
            {description && (
              <p className={dialogDescriptionVariants()}>{description}</p>
            )}
          </>
        )}
      </div>
    );
  }
);

DialogHeader.displayName = "DialogHeader";

export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(dialogBodyVariants(), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

DialogBody.displayName = "DialogBody";

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ children, align = "end", className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(dialogFooterVariants({ align }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

DialogFooter.displayName = "DialogFooter";
