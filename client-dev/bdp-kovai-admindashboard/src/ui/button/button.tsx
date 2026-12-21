import { useNavigate } from "react-router";
import { cn } from "@app/utils/cn";
import { useDebounce } from "@app/utils/CustomHooks/useDebounce";
import { buttonVariants, iconSizeMap } from "./button.variants";
import type { ButtonProps } from "./button.types";
import { Icon } from "@app/ui/icon";
import { Spinner } from "@app/ui/spinner";

/**
 * Button Component
 *
 * Flexible, accessible button component with full Tailwind override support.
 *
 * Features:
 * - Multiple visual variants (primary, accent, outline, ghost, text)
 * - Size variants (sm, md, lg) - fully overridable
 * - Icon support (prefix, suffix, icon-only, dual icons)
 * - Loading states with optional loading text
 * - Active state highlight
 * - Polymorphic (can render as button or anchor)
 * - Internal navigation support (react-router)
 * - Debounced onClick
 * - Wireframe placeholder mode
 * - Full Tailwind className override support
 *
 * @example
 * // Basic usage
 * <Button variant="primary" size="md">Click me</Button>
 *
 * @example
 * // With icon
 * <Button icon={Plus}>Add Item</Button>
 *
 * @example
 * // Custom size override
 * <Button size="md" className="h-16 px-10 text-xl">Large Custom</Button>
 *
 * @example
 * // Icon only
 * <Button icon={X} iconOnly aria-label="Close" />
 *
 * @example
 * // Loading state
 * <Button loading loadingText="Saving...">Save</Button>
 *
 * @example
 * // Responsive sizing
 * <Button className="h-8 md:h-10 lg:h-12">Responsive</Button>
 *
 * @example
 * // Navigation
 * <Button href="/dashboard">Go to Dashboard</Button>
 *
 * @example
 * // External link
 * <Button as="a" href="https://example.com" target="_blank">
 *   External Link
 * </Button>
 */
export function Button({
  children,
  variant,
  size = "md",
  icon,
  iconPosition = "left",
  iconOnly = false,
  iconLeft,
  iconRight,
  loading = false,
  loadingText,
  active = false,
  wireframe = false,
  href,
  as = "button",
  delay = 100,
  fullWidth = false,
  rounded = false,
  disabled = false,
  className,
  iconClassName,
  onClick,
  ...props
}: ButtonProps) {
  const navigate = useNavigate();

  // Wireframe placeholder mode
  if (wireframe) {
    return (
      <span
        className={cn("inline-block h-10 w-32 bg-border animate-pulse rounded-md", className)}
        role="presentation"
        aria-hidden="true"
      />
    );
  }

  // Navigation handler with debounce
  const handleClick = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (href && as === "button") {
      e.preventDefault();
      navigate(href);
    }
    onClick?.(e as any);
  };

  const debouncedClick = useDebounce(handleClick, delay, { leading: true });

  // Determine icon configuration
  const showIconLeft = Boolean((icon && iconPosition === "left") || iconLeft);
  const LeftIcon = iconLeft ? iconLeft : icon;
  const showIconRight = Boolean((icon && iconPosition === "right") || iconRight);
  const RightIcon = iconLeft ? iconLeft : icon;

  // Icon size (can be overridden via iconClassName) - handle null size
  const iconSize = cn(size ? iconSizeMap[size] : iconSizeMap.md, iconClassName);

  // Button content
  const content = (
    <>
      {/* Left icon or loading spinner */}
      {loading ? (
        <Spinner className={iconSize} />
      ) : showIconLeft && LeftIcon ? (
        <Icon icon={LeftIcon} className={iconSize} />
      ) : null}

      {/* Text content (hidden in icon-only mode) */}
      {!iconOnly && <>{loading && loadingText ? loadingText : children}</>}

      {/* Right icon (not shown during loading) */}
      {!loading && showIconRight && RightIcon ? (
        <Icon icon={RightIcon} className={iconSize} />
      ) : null}
    </>
  );

  // Common classes (merged with user className - user className has priority)
  const classes = cn(
    buttonVariants({
      variant,
      size,
      iconOnly,
      loading,
      active,
      fullWidth,
      rounded,
    }),
    className, // User className LAST = highest priority for overrides
  );

  // Render as anchor element
  if (as === "a") {
    return (
      <a
        className={classes}
        onClick={debouncedClick}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </a>
    );
  }

  // Render as button element
  return (
    <button
      className={classes}
      disabled={disabled || loading}
      onClick={debouncedClick}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
}
