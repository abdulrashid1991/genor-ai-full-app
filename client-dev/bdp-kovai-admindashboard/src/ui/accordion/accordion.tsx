import { createContext, useContext, useState, forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { ChevronDown } from "lucide-react";
import {
  accordionVariants,
  accordionItemVariants,
  accordionTriggerVariants,
  accordionContentVariants,
} from "./accordion.variants";
import type {
  AccordionProps,
  AccordionItemProps,
  AccordionTriggerProps,
  AccordionContentProps,
} from "./accordion.types";

interface AccordionContextValue {
  type: "single" | "multiple";
  value: string | string[];
  onValueChange: (value: string) => void;
  collapsible: boolean;
  variant: "default" | "bordered" | "separated";
}

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined);

const useAccordionContext = () => {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error("Accordion components must be used within Accordion");
  }
  return context;
};

interface AccordionItemContextValue {
  value: string;
  isOpen: boolean;
  disabled: boolean;
}

const AccordionItemContext = createContext<AccordionItemContextValue | undefined>(undefined);

const useAccordionItemContext = () => {
  const context = useContext(AccordionItemContext);
  if (!context) {
    throw new Error("AccordionTrigger/AccordionContent must be used within AccordionItem");
  }
  return context;
};

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      type = "single",
      defaultValue,
      value: controlledValue,
      onValueChange,
      collapsible = false,
      variant = "default",
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState<string | string[]>(
      defaultValue || controlledValue || (type === "multiple" ? [] : ""),
    );

    const value = controlledValue !== undefined ? controlledValue : internalValue;

    const handleValueChange = (itemValue: string) => {
      let newValue: string | string[];

      if (type === "multiple") {
        const currentValues = Array.isArray(value) ? value : [];
        newValue = currentValues.includes(itemValue)
          ? currentValues.filter((v) => v !== itemValue)
          : [...currentValues, itemValue];
      } else {
        newValue = value === itemValue && collapsible ? "" : itemValue;
      }

      if (controlledValue === undefined) {
        setInternalValue(newValue);
      }
      onValueChange?.(newValue);
    };

    return (
      <AccordionContext.Provider
        value={{ type, value, onValueChange: handleValueChange, collapsible, variant }}
      >
        <div ref={ref} className={twMerge(accordionVariants({ variant }), className)} {...props}>
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);

Accordion.displayName = "Accordion";

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, disabled = false, children, className, ...props }, ref) => {
    const { value: accordionValue, variant } = useAccordionContext();
    const isOpen = Array.isArray(accordionValue)
      ? accordionValue.includes(value)
      : accordionValue === value;

    return (
      <AccordionItemContext.Provider value={{ value, isOpen, disabled }}>
        <div
          ref={ref}
          className={twMerge(accordionItemVariants({ variant }), className)}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  },
);

AccordionItem.displayName = "AccordionItem";

export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ children, className, ...props }, ref) => {
    const { onValueChange } = useAccordionContext();
    const { value, isOpen, disabled } = useAccordionItemContext();

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        data-state={isOpen ? "open" : "closed"}
        onClick={() => onValueChange(value)}
        className={twMerge(accordionTriggerVariants(), className)}
        {...props}
      >
        {children}
        <ChevronDown />
      </button>
    );
  },
);

AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ children, className, ...props }, ref) => {
    const { isOpen } = useAccordionItemContext();

    return (
      <div
        ref={ref}
        data-state={isOpen ? "open" : "closed"}
        className={twMerge(accordionContentVariants(), className)}
        {...props}
      >
        <div className="px-4 pb-4 pt-0">{children}</div>
      </div>
    );
  },
);

AccordionContent.displayName = "AccordionContent";
