import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Card variant
   * @default "default"
   */
  variant?: "default" | "outlined" | "elevated";

  /**
   * Padding size
   * @default "md"
   */
  padding?: "none" | "sm" | "md" | "lg";

  /**
   * Make card hoverable (adds hover effect)
   * @default false
   */
  hoverable?: boolean;

  /**
   * Make card clickable (adds cursor pointer)
   * @default false
   */
  clickable?: boolean;
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Header title
   */
  title?: ReactNode;

  /**
   * Header subtitle/description
   */
  subtitle?: ReactNode;

  /**
   * Action element (e.g., button, icon)
   */
  action?: ReactNode;
}

export interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Footer alignment
   * @default "end"
   */
  align?: "start" | "center" | "end" | "between";
}
