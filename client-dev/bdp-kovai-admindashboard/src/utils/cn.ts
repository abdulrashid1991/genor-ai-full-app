import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind classes with proper conflict resolution
 * Combines clsx for conditional classes and twMerge for Tailwind deduplication
 * 
 * @example
 * cn("px-4 py-2", condition && "bg-red-500", "bg-blue-500")
 * // Result: "px-4 py-2 bg-blue-500" (bg-red-500 is overridden)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
