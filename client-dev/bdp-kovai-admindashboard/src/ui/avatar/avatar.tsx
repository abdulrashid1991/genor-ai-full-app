import { forwardRef, useState, Children, cloneElement, isValidElement } from "react";
import { twMerge } from "tailwind-merge";
import { User } from "lucide-react";
import {
  avatarVariants,
  avatarImageVariants,
  avatarStatusVariants,
  avatarGroupVariants,
} from "./avatar.variants";
import type { AvatarProps, AvatarGroupProps } from "./avatar.types";

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      size = "md",
      shape = "circular",
      src,
      alt = "",
      fallback,
      fallbackElement,
      status,
      showStatus = false,
      className,
      ...props
    },
    ref,
  ) => {
    const [imageError, setImageError] = useState(false);

    const showImage = src && !imageError;
    const showFallback = !showImage;

    return (
      <div ref={ref} className={twMerge(avatarVariants({ size, shape }), className)} {...props}>
        {showImage && (
          <img
            src={src}
            alt={alt}
            className={avatarImageVariants()}
            onError={() => setImageError(true)}
          />
        )}
        {showFallback && (
          <>
            {fallbackElement ? (
              fallbackElement
            ) : fallback ? (
              <span>{fallback.slice(0, 2)}</span>
            ) : (
              <User className="w-1/2 h-1/2" />
            )}
          </>
        )}
        {showStatus && status && (
          <span
            className={avatarStatusVariants({ size, status })}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max = 5, size = "md", children, className, ...props }, ref) => {
    const childArray = Children.toArray(children);
    const displayChildren = childArray.slice(0, max);
    const remainingCount = Math.max(0, childArray.length - max);

    return (
      <div ref={ref} className={twMerge(avatarGroupVariants(), className)} {...props}>
        {displayChildren.map((child, index) => {
          if (isValidElement<AvatarProps>(child)) {
            return cloneElement(child, {
              ...child.props,
              size,
              key: index,
              className: twMerge(
                "ring-2 ring-background",
                child.props.className as string | undefined,
              ),
            });
          }
          return child;
        })}
        {remainingCount > 0 && (
          <Avatar size={size} fallback={`+${remainingCount}`} className="ring-2 ring-background" />
        )}
      </div>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";
