import type { HTMLAttributes } from "react";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Skeleton variant
   * @default "rectangular"
   */
  variant?: "text" | "circular" | "rectangular";
  
  /**
   * Width of the skeleton (CSS value)
   */
  width?: string | number;
  
  /**
   * Height of the skeleton (CSS value)
   */
  height?: string | number;
  
  /**
   * Animation type
   * @default "pulse"
   */
  animation?: "pulse" | "wave" | "none";
}
