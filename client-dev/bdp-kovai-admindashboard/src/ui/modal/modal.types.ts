import type ReactModal from "react-modal";

/**
 * Modal Component Props
 *
 * Modal dialog using react-modal with our design system.
 */
export interface ModalProps extends ReactModal.Props {
  /**
   * Modal is open
   */
  isOpen: boolean;

  /**
   * Close handler
   */
  onRequestClose: () => void;
  onClose?:()=>void;

  /**
   * Size variant
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "xl" | "full";

  /**
   * Modal title
   */
  title?: string;

  /**
   * Show close button
   * @default true
   */
  showCloseButton?: boolean;

  /**
   * Close on overlay click
   * @default true
   */
  closeOnOverlayClick?: boolean;

  /**
   * Close on escape key
   * @default true
   */
  closeOnEscape?: boolean;

  /**
   * Children content
   */
  children: React.ReactNode;
}
