import type { ImgHTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import type { imageVariants } from "./image.variants";

/**
 * Image Component Props
 *
 * Responsive image with lazy loading and aspect ratio control.
 */
export interface ImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "loading">,
    VariantProps<typeof imageVariants> {
  /**
   * Image source URL
   * @required
   */
  src: string;

  /**
   * Alternative text for accessibility
   * @required
   */
  alt: string;

  /**
   * Aspect ratio (prevents layout shift)
   * @default undefined
   */
  aspectRatio?: "square" | "video" | "portrait" | "ultrawide" | "4/3" | "3/2" | "16/9" | "21/9";

  /**
   * Object fit behavior
   * @default "cover"
   */
  fit?: "cover" | "contain" | "fill" | "none" | "scale-down";

  /**
   * Object position
   * @default "center"
   */
  position?: "center" | "top" | "bottom" | "left" | "right";

  /**
   * Border radius
   * @default undefined
   */
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "full";

  /**
   * Loading strategy
   * @default "lazy"
   */
  loading?: "lazy" | "eager";

  /**
   * Show skeleton while loading
   * @default false
   */
  skeleton?: boolean;

  /**
   * Fallback image URL on error
   * @default undefined
   */
  fallback?: string;

  /**
   * Custom fallback component
   * @default undefined
   */
  fallbackComponent?: React.ReactNode;

  /**
   * Callback when image loads successfully
   */
  onLoad?: () => void;

  /**
   * Callback when image fails to load
   */
  onError?: () => void;
}
