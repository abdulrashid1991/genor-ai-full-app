import type { HTMLAttributes, ReactNode } from "react";

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Default active tab value
   */
  defaultValue?: string;
  
  /**
   * Controlled active tab value
   */
  value?: string;
  
  /**
   * Callback when tab changes
   */
  onValueChange?: (value: string) => void;
  
  /**
   * Tabs variant
   * @default "default"
   */
  variant?: "default" | "pills" | "underline";
  
  /**
   * Tabs children (TabsList and TabsContent components)
   */
  children: ReactNode;
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Tab list children (TabsTrigger components)
   */
  children: ReactNode;
}

export interface TabsTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  /**
   * Tab value (unique identifier)
   */
  value: string;
  
  /**
   * Tab label
   */
  children: ReactNode;
  
  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Tab value (matches TabsTrigger value)
   */
  value: string;
  
  /**
   * Tab content
   */
  children: ReactNode;
}
