import type { HTMLAttributes, ReactNode } from "react";

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Accordion type
   * @default "single"
   */
  type?: "single" | "multiple";
  
  /**
   * Default open items (array of values for "multiple", single value for "single")
   */
  defaultValue?: string | string[];
  
  /**
   * Controlled open items
   */
  value?: string | string[];
  
  /**
   * Callback when accordion state changes
   */
  onValueChange?: (value: string | string[]) => void;
  
  /**
   * Allow collapsing all items
   * @default false
   */
  collapsible?: boolean;
  
  /**
   * Accordion variant
   * @default "default"
   */
  variant?: "default" | "bordered" | "separated";
  
  /**
   * Accordion children (AccordionItem components)
   */
  children: ReactNode;
}

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Unique item value
   */
  value: string;
  
  /**
   * Item is disabled
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Item children
   */
  children: ReactNode;
}

export interface AccordionTriggerProps
  extends HTMLAttributes<HTMLButtonElement> {
  /**
   * Trigger content
   */
  children: ReactNode;
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Content
   */
  children: ReactNode;
}
