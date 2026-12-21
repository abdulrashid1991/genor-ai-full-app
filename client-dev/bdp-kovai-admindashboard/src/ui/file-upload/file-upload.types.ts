import type { HTMLAttributes, ReactNode } from "react";

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /**
   * Accepted file types (e.g., "image/*", ".pdf,.doc")
   */
  accept?: string;
  
  /**
   * Allow multiple files
   * @default false
   */
  multiple?: boolean;
  
  /**
   * Maximum file size in bytes
   */
  maxSize?: number;
  
  /**
   * Maximum number of files
   */
  maxFiles?: number;
  
  /**
   * Callback when files are selected
   */
  onChange?: (files: File[]) => void;
  
  /**
   * Current files
   */
  value?: File[];
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Show file preview
   * @default true
   */
  showPreview?: boolean;
  
  /**
   * Custom upload text
   */
  uploadText?: ReactNode;
  
  /**
   * Error message
   */
  error?: string;
}
