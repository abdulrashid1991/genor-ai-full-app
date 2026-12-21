import type { HTMLAttributes, ReactNode } from "react";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Avatar size
   * @default "md"
   */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  
  /**
   * Avatar shape
   * @default "circular"
   */
  shape?: "circular" | "square";
  
  /**
   * Image source URL
   */
  src?: string;
  
  /**
   * Image alt text
   */
  alt?: string;
  
  /**
   * Fallback initials or text
   */
  fallback?: string;
  
  /**
   * Custom fallback element (overrides fallback text)
   */
  fallbackElement?: ReactNode;
  
  /**
   * Status indicator
   */
  status?: "online" | "offline" | "away" | "busy";
  
  /**
   * Show status indicator
   * @default false
   */
  showStatus?: boolean;
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Maximum avatars to show before truncating
   * @default 5
   */
  max?: number;
  
  /**
   * Avatar size (passed to children)
   * @default "md"
   */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  
  /**
   * Avatar children
   */
  children: ReactNode;
}
