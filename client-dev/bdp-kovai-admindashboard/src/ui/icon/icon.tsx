import { cn } from "@app/utils/cn";
import type { IconProps } from "./icon.types";

/**
 * Icon Component
 *
 * Flexible icon renderer supporting:
 * - Lucide React icons
 * - Custom React components
 * - SVG paths/URLs
 *
 * @example
 * import { Plus } from "lucide-react";
 * <Icon icon={Plus} className="h-4 w-4" />
 *
 * @example
 * <Icon icon="/assets/logo.svg" className="h-6 w-6" />
 */
export function Icon({ icon: IconComponent, className, ...props }: IconProps) {
  // String = SVG path or URL
  if (typeof IconComponent === "string") {
    return <img src={IconComponent} alt="" className={cn("inline-block", className)} {...props} />;
  }

  // React component (Lucide, custom, etc.)
  return <IconComponent className={className} aria-hidden="true" {...props} />;
}
