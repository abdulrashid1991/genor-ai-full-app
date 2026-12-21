/**
 * Icon component types
 */

/**
 * Icon component - Can be:
 * - Lucide React component
 * - Custom React component with className prop
 * - SVG path/URL string
 */
export type IconComponent =
  | React.ComponentType<{ className?: string }>
  | React.FunctionComponent<{ className?: string }>
  | string;

/**
 * Icon props
 */
export interface IconProps {
  /** Icon to render */
  icon: IconComponent;

  /** Additional className for styling */
  className?: string;

  /** Accessibility label */
  "aria-label"?: string;
}
