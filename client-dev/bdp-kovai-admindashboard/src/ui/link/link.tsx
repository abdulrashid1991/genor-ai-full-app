import { useNavigate, useLocation } from "react-router";
import { cn } from "@app/utils/cn";
import { linkVariants } from "./link.variants";
import type { LinkProps } from "./link.types";
import { ExternalLink } from "lucide-react";

/**
 * Link Component
 *
 * Navigation link with React Router integration and semantic styling.
 *
 * Features:
 * - React Router integration for internal navigation
 * - External link detection and security (rel="noopener noreferrer")
 * - Color variants using semantic tokens
 * - Underline variants (none, hover, always)
 * - Active state highlighting (current page)
 * - Optional external link icon
 * - Disabled state
 * - Full Tailwind className override support
 * - Accessible (focus states, keyboard navigation)
 *
 * Use Cases:
 * - Inline text links (within paragraphs)
 * - Navigation menu items
 * - Footer links
 * - Breadcrumbs
 * - Call-to-action links
 *
 * @example
 * // Basic internal link
 * <Link href="/about">About Us</Link>
 *
 * @example
 * // Inline text link
 * <Text>
 *   Read our <Link href="/terms" variant="accent">terms of service</Link> for details.
 * </Text>
 *
 * @example
 * // External link (auto-detects https://)
 * <Link href="https://example.com">
 *   Visit Website
 * </Link>
 *
 * @example
 * // Navigation menu with active state
 * <Link 
 *   href="/dashboard" 
 *   active={pathname === "/dashboard"}
 *   weight="medium"
 * >
 *   Dashboard
 * </Link>
 *
 * @example
 * // Always underlined link
 * <Link href="/contact" underline="always">
 *   Contact Us
 * </Link>
 *
 * @example
 * // Muted link (secondary text)
 * <Link href="/privacy" variant="muted">
 *   Privacy Policy
 * </Link>
 *
 * @example
 * // Inverse link (on dark backgrounds)
 * <Section background="brand">
 *   <Link href="/home" variant="inverse">Home</Link>
 * </Section>
 *
 * @example
 * // External link with icon
 * <Link href="https://docs.example.com" external>
 *   Documentation
 * </Link>
 *
 * @example
 * // Disabled link
 * <Link href="/coming-soon" disabled>
 *   Coming Soon
 * </Link>
 *
 * @example
 * // Custom styling
 * <Link 
 *   href="/features" 
 *   className="text-lg hover:text-success"
 * >
 *   Features
 * </Link>
 *
 * @example
 * // Unstyled (full control)
 * <Link 
 *   href="/custom" 
 *   variant="unstyled" 
 *   className="px-4 py-2 bg-accent text-white rounded-md"
 * >
 *   Custom Styled Link
 * </Link>
 */
export function Link({
  href,
  variant,
  underline,
  weight,
  external: externalProp,
  newTab: newTabProp,
  active,
  disabled,
  className,
  children,
  ...props
}: LinkProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Detect external URLs
  const isExternal = externalProp ?? (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("//"));

  // Auto open external links in new tab (unless explicitly set)
  const openInNewTab = newTabProp ?? isExternal;

  // Auto-detect active state if not provided (for internal links)
  const isActive = active ?? (!isExternal && location.pathname === href);

  // Handle internal navigation
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      e.preventDefault();
      return;
    }

    // If internal link and not opening in new tab
    if (!isExternal && !openInNewTab && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      navigate(href);
    }

    // Call user's onClick if provided
    props.onClick?.(e);
  };

  // External link security attributes
  const externalAttrs = isExternal
    ? {
        rel: "noopener noreferrer",
        ...(openInNewTab && { target: "_blank" }),
      }
    : {};

  // Show external icon for external links (if external prop is explicitly true)
  const showExternalIcon = externalProp && isExternal;

  return (
    <a
      href={disabled ? undefined : href}
      className={cn(
        linkVariants({
          variant,
          underline,
          weight,
          active: isActive,
          disabled,
        }),
        className,
      )}
      onClick={handleClick}
      {...externalAttrs}
      {...props}
    >
      {children}
      {showExternalIcon && <ExternalLink className="w-3.5 h-3.5" />}
    </a>
  );
}
