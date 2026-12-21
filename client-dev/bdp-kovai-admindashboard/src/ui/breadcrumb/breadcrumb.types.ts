import type { HTMLAttributes, ReactNode } from "react";

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /**
   * Separator element
   * @default "/"
   */
  separator?: ReactNode;
  
  /**
   * Breadcrumb children (BreadcrumbItem components)
   */
  children: ReactNode;
}

export interface BreadcrumbItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Link href (if not provided, renders as text)
   */
  href?: string;
  
  /**
   * Is current/active page
   * @default false
   */
  current?: boolean;
  
  /**
   * Item content
   */
  children: ReactNode;
}
