import type {
  ButtonHTMLAttributes,
  DetailedHTMLProps,
  ElementType,
  HTMLAttributes,
  HTMLAttributeAnchorTarget,
  ImgHTMLAttributes,
  ReactNode,
  LabelHTMLAttributes,
} from "react";
import ReactModal from "react-modal";

// Layout component names
export type LayoutComponentName =
  | "div"
  | "section"
  | "span"
  | "header"
  | "footer"
  | "nav"
  | "main"
  | "article"
  | "aside"
  | "ul"
  | "ol";

// Color system - based on your CSS variables and Tailwind config
export type FontColorType =
  | "primary"
  | "secondary"
  | "muted"
  | "muted-light"
  | "muted-dark"
  | "white"
  | "black"
  | "light"
  | "dark"
  | "success"
  | "warning"
  | "error";

export type BackgroundColorType =
  | "primary"
  | "secondary"
  | "tertiary"
  | "dark"
  | "darker"
  | "dark-muted"
  | "surface"
  | "card"
  | "soft"
  | "white"
  | "black"
  | "success"
  | "warning"
  | "error"
  | "transparent"
  | "success-lite";

// Layout types
export type FlexDirectionClass = "row" | "column" | "row-reverse" | "column-reverse" | "col";
export type FlexAlignClass = "center" | "start" | "end" | "stretch";
export type FlexJustifyClass = "center" | "start" | "end" | "between" | "around" | "evenly";
export type AppPositionClass = "relative" | "absolute" | "fixed" | "sticky";

// Sizing - based on your tailwind config and CSS variables
export type AppGapType = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "none" | "0";
export type AppRadiusClass = "full" | "xl" | "lg" | "md" | "sm" | "none" | "0";

// Width and height classes
export type AppWidthClass = "w-100" | "w-75" | "w-50" | "w-25" | "w-0" | "w-auto" | string;
export type AppHeightClass =
  | "h-100"
  | "h-75"
  | "h-50"
  | "h-25"
  | "h-0"
  | "h-100svh"
  | "h-auto"
  | string;

// Spacing types
// Generate all combinations of spacing classes based on your Tailwind config and CSS variables
// p-* (padding all sides)
export type PaddingClass = "p-xs" | "p-sm" | "p-md" | "p-lg" | "p-xl" | "p-0";

// pt-* (padding top)
export type PaddingTopClass = "pt-xs" | "pt-sm" | "pt-md" | "pt-lg" | "pt-xl" | "pt-0";

// pr-* (padding right)
export type PaddingRightClass = "pr-xs" | "pr-sm" | "pr-md" | "pr-lg" | "pr-xl" | "pr-0";

// pb-* (padding bottom)
export type PaddingBottomClass = "pb-xs" | "pb-sm" | "pb-md" | "pb-lg" | "pb-xl" | "pb-0";

// pl-* (padding left)
export type PaddingLeftClass = "pl-xs" | "pl-sm" | "pl-md" | "pl-lg" | "pl-xl" | "pl-0";

// px-* (padding left and right)
export type PaddingXClass = "px-xs" | "px-sm" | "px-md" | "px-lg" | "px-xl" | "px-0";

// py-* (padding top and bottom)
export type PaddingYClass = "py-xs" | "py-sm" | "py-md" | "py-lg" | "py-xl" | "py-0";

// Combined padding type
export type AppPaddingClass =
  | PaddingClass
  | PaddingTopClass
  | PaddingRightClass
  | PaddingBottomClass
  | PaddingLeftClass
  | PaddingXClass
  | PaddingYClass;

// m-* (margin all sides)
export type MarginClass = "m-xs" | "m-sm" | "m-md" | "m-lg" | "m-xl" | "m-0";

// mt-* (margin top)
export type MarginTopClass = "mt-xs" | "mt-sm" | "mt-md" | "mt-lg" | "mt-xl" | "mt-0";

// mr-* (margin right)
export type MarginRightClass = "mr-xs" | "mr-sm" | "mr-md" | "mr-lg" | "mr-xl" | "mr-0";

// mb-* (margin bottom)
export type MarginBottomClass = "mb-xs" | "mb-sm" | "mb-md" | "mb-lg" | "mb-xl" | "mb-0";

// ml-* (margin left)
export type MarginLeftClass = "ml-xs" | "ml-sm" | "ml-md" | "ml-lg" | "ml-xl" | "ml-0";

// mx-* (margin left and right)
export type MarginXClass = "mx-xs" | "mx-sm" | "mx-md" | "mx-lg" | "mx-xl" | "mx-0";

// my-* (margin top and bottom)
export type MarginYClass = "my-xs" | "my-sm" | "my-md" | "my-lg" | "my-xl" | "my-0";

// Combined margin type
export type AppMarginClass =
  | MarginClass
  | MarginTopClass
  | MarginRightClass
  | MarginBottomClass
  | MarginLeftClass
  | MarginXClass
  | MarginYClass;

export type AppTextVariant =
  | "large"
  | "heading1"
  | "heading2"
  | "body"
  | "body1"
  | "body2"
  | "small"
  | "default";

export type TextComponentName =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "label"
  | "span"
  | "small";

export type FontWeightType = "regular" | "medium" | "semibold" | "bold" | "weight-light";

// Font family types - based on variables.css
export type FontFamilyType = "inter" | "manrope" | "urbanist" | "urbane" | "space";

export type TextAlignType = "left" | "center" | "right";

export type TextDecorationType = "line--through" | "under-line" | "";

export type TextTransformType = "uppercase" | "lowercase" | "capitalize" | "normal";

export type TextWhitespaceType = "normal" | "nowrap" | "pre" | "preline" | "prewrap";

// Icon types
export type AppIconSize = "xxl" | "xl" | "lg" | "md" | "sm";

export type IconType = "link" | "div" | "button" | "";

export type IconProps = React.SVGProps<SVGSVGElement>;

export interface ActiveIconProps extends IconProps {
  active?: boolean;
}

export type IconComponentProp =
  | React.FunctionComponent<IconProps | ActiveIconProps> // Lucide-react components
  | React.ComponentType<any>
  | "placeholder"
  | string; // svg url or path string
// Button types
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "text"
  | "rounded-primary"
  | "light"
  | "outline"
  | "outline-light";

// Dynamic Element Props
export interface DynamicElementProps<E extends ElementType = any> {
  as?: E;
  children?: ReactNode;
  className?: string;
  [key: string]: any;
}

// Component Props
export interface AppBlockProps extends DetailedHTMLProps<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> {
  as?: LayoutComponentName;
  width?: AppWidthClass;
  height?: AppHeightClass;
  margin?: AppMarginClass | AppMarginClass[];
  padding?: AppPaddingClass | AppPaddingClass[];
  direction?: FlexDirectionClass;
  flex?: boolean;
  align?: FlexAlignClass;
  justify?: FlexJustifyClass;
  background?: BackgroundColorType;
  gap?: AppGapType;
  wrap?: boolean;
  position?: AppPositionClass;
  children?: ReactNode;
  radius?: AppRadiusClass;
  className?: string;
}

export interface TextProps extends DetailedHTMLProps<
  LabelHTMLAttributes<HTMLLabelElement>,
  HTMLLabelElement
> {
  variant?: AppTextVariant;
  color?: FontColorType;
  weight?: FontWeightType;
  font?: FontFamilyType;
  textDecoration?: TextDecorationType;
  as?: TextComponentName;
  children: React.ReactNode;
  align?: TextAlignType;
  truncate?: boolean;
  breakWord?: boolean;
  transform?: TextTransformType;
  whitespace?: TextWhitespaceType;
  lineClamp?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export interface AppIconProps {
  icon: IconComponentProp;
  size?: AppIconSize;
  color?: FontColorType;
  type?: IconType;
  href?: string;
  target?: HTMLAttributeAnchorTarget;
  className?: string;
  buttonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  active?: boolean;
  wireframe?: boolean;
}

export interface AppButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: IconComponentProp;
  className?: string;
  children?: React.ReactNode;
  delay?: number;
  iconProps?: Partial<AppIconProps>;
  loading?: boolean;
  wireframe?: boolean;
  href?: string;
}

export interface AppDividerProps {
  width?: AppWidthClass;
  children?: ReactNode;
  className?: string;
}

export interface AppAvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  size: AppIconSize;
  color?: FontColorType;
  icon: IconComponentProp;
  type?: IconType;
  href?: string;
  target?: HTMLAttributeAnchorTarget;
  className?: string;
  buttonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
}

/**
 * Type of placeholder to display
 */
export type PlaceholderType = "image" | "chart" | "map" | "video" | "avatar" | "custom";

/**
 * Props for the AppPlaceholder component
 */

export interface AppPlaceholderProps extends Omit<AppBlockProps, "children" | "background"> {
  /** Width — supports % | px | rem | Tailwind class | AppBlock width */
  width?: string;
  /** Height — supports % | px | rem | Tailwind class | AppBlock height */
  height?: string;
  /** Text label under the icon */
  text?: string;
  /** Type controls icon + default bg */
  type?: PlaceholderType;
  /** Border radius (uses AppBlock radius tokens) */
  radius?: AppRadiusClass;
  /** Override the placeholder icon */
  iconOverride?: any;
  /** Override background token if needed */
  background?: BackgroundColorType;
  className?: string;
}

/**
 * Props for the AppModal component
 */
export interface AppModalProps extends ReactModal.Props {
  title?: React.ReactNode;
  children?: React.ReactNode;
  size?: ModalSize;
  centered?: boolean;
  closable?: boolean;
  showCloseButton?: boolean;
  footer?: React.ReactNode;
  wireframe?: boolean;
  contentClassName?: string;
  overlayClassName?: string;
}

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

/* ==============================================
   GRID TYPES
============================================== */

// Grid template columns (1-12, none, subgrid)
export type GridColsType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "none" | "subgrid";

// Grid template rows (1-12, none, subgrid)
export type GridRowsType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "none" | "subgrid";

// Col/Row span (1-12, full, auto)
export type GridSpanType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "full" | "auto";

// Col/Row start/end (1-13, auto)
export type GridStartEndType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | "auto";

// Grid flow
export type GridFlowType = "row" | "col" | "column" | "dense" | "row-dense" | "col-dense";

// Grid auto rows/cols
export type GridAutoType = "auto" | "min" | "max" | "fr";

// Grid alignment types
export type GridAlignItemsType = FlexAlignClass | "baseline";
export type GridJustifyItemsType = FlexAlignClass;
export type GridPlaceItemsType = FlexAlignClass;

// Grid item self alignment
export type GridJustifySelfType = FlexAlignClass | "auto";
export type GridAlignSelfType = FlexAlignClass | "auto" | "baseline";
export type GridPlaceSelfType = FlexAlignClass | "auto";

/**
 * Props for the AppGrid component (CSS Grid container)
 */
export interface AppGridProps extends DetailedHTMLProps<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> {
  /** HTML element type */
  as?: LayoutComponentName;
  /** Number of columns (grid-template-columns) */
  cols?: GridColsType;
  /** Number of rows (grid-template-rows) */
  rows?: GridRowsType;
  /** Gap between grid items */
  gap?: AppGapType;
  /** Horizontal gap (column gap) */
  gapX?: AppGapType;
  /** Vertical gap (row gap) */
  gapY?: AppGapType;
  /** Align items on block axis */
  alignItems?: GridAlignItemsType;
  /** Justify items on inline axis */
  justifyItems?: GridJustifyItemsType;
  /** Shorthand for align + justify items */
  placeItems?: GridPlaceItemsType;
  /** Grid auto flow direction */
  flow?: GridFlowType;
  /** Auto-generated row sizing */
  autoRows?: GridAutoType;
  /** Auto-generated column sizing */
  autoCols?: GridAutoType;
  /** Width */
  width?: AppWidthClass;
  /** Height */
  height?: AppHeightClass;
  /** Margin */
  margin?: AppMarginClass | AppMarginClass[];
  /** Padding */
  padding?: AppPaddingClass | AppPaddingClass[];
  /** Background color */
  background?: BackgroundColorType;
  /** CSS position */
  position?: AppPositionClass;
  /** Border radius */
  radius?: AppRadiusClass;
  /** Custom className */
  className?: string;
  /** Children */
  children?: ReactNode;
}

/**
 * Props for the AppGridItem component (CSS Grid item)
 */
export interface AppGridItemProps extends DetailedHTMLProps<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> {
  /** HTML element type */
  as?: LayoutComponentName;
  /** Column span (col-span-*) */
  colSpan?: GridSpanType;
  /** Row span (row-span-*) */
  rowSpan?: GridSpanType;
  /** Column start line */
  colStart?: GridStartEndType;
  /** Column end line */
  colEnd?: GridStartEndType;
  /** Row start line */
  rowStart?: GridStartEndType;
  /** Row end line */
  rowEnd?: GridStartEndType;
  /** Justify self (inline axis) */
  justifySelf?: GridJustifySelfType;
  /** Align self (block axis) */
  alignSelf?: GridAlignSelfType;
  /** Shorthand for align + justify self */
  placeSelf?: GridPlaceSelfType;
  /** Order in grid */
  order?: number;
  /** Width */
  width?: AppWidthClass;
  /** Height */
  height?: AppHeightClass;
  /** Margin */
  margin?: AppMarginClass | AppMarginClass[];
  /** Padding */
  padding?: AppPaddingClass | AppPaddingClass[];
  /** Background color */
  background?: BackgroundColorType;
  /** CSS position */
  position?: AppPositionClass;
  /** Border radius */
  radius?: AppRadiusClass;
  /** Custom className */
  className?: string;
  /** Children */
  children?: ReactNode;
}
