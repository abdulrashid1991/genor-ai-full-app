import { useState } from "react";
import { cn } from "@app/utils/cn";
import { imageVariants, imageContainerVariants, skeletonVariants } from "./image.variants";
import type { ImageProps } from "./image.types";
import { ImageOff } from "lucide-react";

/**
 * Image Component
 *
 * Responsive image with lazy loading, aspect ratio control, and error handling.
 *
 * Features:
 * - Lazy loading by default (native browser support)
 * - Aspect ratio preservation (prevents layout shift)
 * - Object-fit control (cover, contain, etc.)
 * - Border radius variants
 * - Skeleton loading state
 * - Fallback image support
 * - Custom fallback component
 * - Error handling
 * - Accessibility (alt text required)
 * - Full Tailwind className override support
 *
 * Use Cases:
 * - Product images
 * - User avatars
 * - Hero images
 * - Gallery/grid layouts
 * - Card images
 * - Background images
 *
 * @example
 * // Basic image
 * <Image src="/photo.jpg" alt="Description" />
 *
 * @example
 * // Square avatar with lazy loading
 * <Image 
 *   src="/avatar.jpg" 
 *   alt="User avatar"
 *   aspectRatio="square"
 *   rounded="full"
 *   loading="lazy"
 * />
 *
 * @example
 * // Video aspect ratio (16:9)
 * <Image 
 *   src="/banner.jpg" 
 *   alt="Banner"
 *   aspectRatio="video"
 *   fit="cover"
 * />
 *
 * @example
 * // Image with skeleton loader
 * <Image 
 *   src="/product.jpg" 
 *   alt="Product"
 *   aspectRatio="square"
 *   skeleton
 * />
 *
 * @example
 * // Image with fallback
 * <Image 
 *   src="/photo.jpg" 
 *   alt="Photo"
 *   fallback="/placeholder.jpg"
 * />
 *
 * @example
 * // Custom fallback component
 * <Image 
 *   src="/photo.jpg" 
 *   alt="Photo"
 *   fallbackComponent={
 *     <div className="flex items-center justify-center bg-surface-secondary">
 *       <Text color="secondary">Image not available</Text>
 *     </div>
 *   }
 * />
 *
 * @example
 * // Eager loading (above fold)
 * <Image 
 *   src="/hero.jpg" 
 *   alt="Hero image"
 *   loading="eager"
 *   aspectRatio="video"
 * />
 *
 * @example
 * // Contain fit (show full image)
 * <Image 
 *   src="/logo.png" 
 *   alt="Logo"
 *   fit="contain"
 *   aspectRatio="square"
 *   className="bg-white p-4"
 * />
 *
 * @example
 * // Portrait orientation
 * <Image 
 *   src="/portrait.jpg" 
 *   alt="Portrait"
 *   aspectRatio="portrait"
 *   position="top"
 * />
 */
export function Image({
  src,
  alt,
  aspectRatio,
  fit,
  position,
  rounded,
  loading = "lazy",
  skeleton = false,
  fallback,
  fallbackComponent,
  className,
  onLoad: onLoadProp,
  onError: onErrorProp,
  ...props
}: ImageProps) {
  const [isLoading, setIsLoading] = useState(skeleton);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  // Handle successful image load
  const handleLoad = () => {
    setIsLoading(false);
    onLoadProp?.();
  };

  // Handle image error
  const handleError = () => {
    setIsLoading(false);
    setHasError(true);

    // Try fallback if provided
    if (fallback && currentSrc !== fallback) {
      setCurrentSrc(fallback);
      setHasError(false);
    }

    onErrorProp?.();
  };

  // If error and no fallback/fallbackComponent, show error state
  if (hasError && !fallback && !fallbackComponent) {
    return (
      <div
        className={cn(
          imageContainerVariants({ aspectRatio, rounded }),
          "flex items-center justify-center bg-surface-secondary",
          className,
        )}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 text-content-muted">
          <ImageOff className="w-8 h-8" />
          <span className="text-xs">Image not available</span>
        </div>
      </div>
    );
  }

  // If error and custom fallback component provided
  if (hasError && fallbackComponent) {
    return (
      <div
        className={cn(imageContainerVariants({ aspectRatio, rounded }), className)}
        role="img"
        aria-label={alt}
      >
        {fallbackComponent}
      </div>
    );
  }

  // If aspect ratio is set, wrap in container
  if (aspectRatio) {
    return (
      <div className={cn(imageContainerVariants({ aspectRatio, rounded }), className)}>
        {/* Skeleton loader */}
        {isLoading && <div className={skeletonVariants({ rounded })} />}

        {/* Image */}
        <img
          src={currentSrc}
          alt={alt}
          loading={loading}
          className={cn(
            imageVariants({ fit, position }),
            "w-full h-full",
            isLoading && "opacity-0",
            !isLoading && "opacity-100 transition-opacity duration-300",
          )}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      </div>
    );
  }

  // No aspect ratio - render image directly
  return (
    <div className={cn("relative", className)}>
      {/* Skeleton loader */}
      {isLoading && <div className={skeletonVariants({ rounded })} />}

      {/* Image */}
      <img
        src={currentSrc}
        alt={alt}
        loading={loading}
        className={cn(
          imageVariants({ fit, position, rounded }),
          "w-full",
          isLoading && "opacity-0",
          !isLoading && "opacity-100 transition-opacity duration-300",
        )}
        onLoad={handleLoad}
        onError={handleError}
        {...props}
      />
    </div>
  );
}
