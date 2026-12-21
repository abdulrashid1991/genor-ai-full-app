import { forwardRef } from "react";
import ReactModal from "react-modal";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";
import { Text } from "../text";
import type { ModalProps } from "./modal.types";
import { modalContentVariants } from "./modal.variants";

// Set app element for accessibility
if (typeof window !== "undefined") {
  ReactModal.setAppElement("#root");
}

/**
 * Modal Component
 *
 * Modal dialog using react-modal with our design system.
 *
 * @example
 * ```tsx
 * <Modal
 *   isOpen={isOpen}
 *   onRequestClose={() => setIsOpen(false)}
 *   title="Confirm Action"
 * >
 *   <p>Are you sure you want to continue?</p>
 * </Modal>
 * ```
 */
export const Modal = forwardRef<ReactModal, ModalProps>(
  (
    {
      isOpen,
      onRequestClose,
      onClose,
      size = "md",
      title,
      showCloseButton = false,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <ReactModal
        ref={ref}
        isOpen={isOpen}
        onRequestClose={() => {
          onRequestClose?.();
          onClose?.();
        }}
        shouldCloseOnOverlayClick={closeOnOverlayClick}
        shouldCloseOnEsc={closeOnEscape}
        className={
          typeof className === "string"
            ? twMerge(modalContentVariants({ size }), className)
            : modalContentVariants({ size })
        }
        overlayClassName="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        {...props}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            {title && (
              <Text variant="h4" className="flex-1">
                {title}
              </Text>
            )}
            {showCloseButton && (
              <button
                onClick={onRequestClose}
                className="p-1 rounded-md hover:bg-muted transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-hidden">{children}</div>
      </ReactModal>
    );
  },
);

Modal.displayName = "Modal";

/**
 * ModalHeader - Optional header component for custom headers
 */
export const ModalHeader = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={twMerge(
      "flex items-center justify-between px-6 py-4 border-b border-border",
      className,
    )}
  >
    {children}
  </div>
);

/**
 * ModalBody - Optional body component for structured content
 */
export const ModalBody = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={twMerge("flex-1 max-h-[calc(70vh)] overflow-y-auto px-6 py-4", className)}>
    {children}
  </div>
);

/**
 * ModalFooter - Optional footer component for actions
 */
export const ModalFooter = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={twMerge(
      "flex items-center justify-end gap-3 px-6 py-4 border-t border-border",
      className,
    )}
  >
    {children}
  </div>
);
