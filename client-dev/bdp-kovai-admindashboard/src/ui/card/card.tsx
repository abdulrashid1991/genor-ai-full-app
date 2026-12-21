import { forwardRef, createContext, useContext } from "react";
import { twMerge } from "tailwind-merge";
import {
  cardVariants,
  cardHeaderVariants,
  cardBodyVariants,
  cardFooterVariants,
} from "./card.variants";
import type { CardProps, CardHeaderProps, CardBodyProps, CardFooterProps } from "./card.types";

interface CardContextValue {
  padding: "none" | "sm" | "md" | "lg";
}

const CardContext = createContext<CardContextValue>({ padding: "md" });

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "default",
      padding = "md",
      hoverable = false,
      clickable = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <CardContext.Provider value={{ padding }}>
        <div
          ref={ref}
          className={twMerge(cardVariants({ variant, padding, hoverable, clickable }), className)}
          {...props}
        >
          {children}
        </div>
      </CardContext.Provider>
    );
  },
);

Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ title, subtitle, action, className, children, ...props }, ref) => {
    const { padding } = useContext(CardContext);
    const hasPadding = padding !== "none";

    return (
      <div ref={ref} className={twMerge(cardHeaderVariants({ hasPadding }), className)} {...props}>
        {title || subtitle || action ? (
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-1">
              {title && <h3 className="text-lg font-semibold text-foreground">{title}</h3>}
              {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        ) : (
          children
        )}
      </div>
    );
  },
);

CardHeader.displayName = "CardHeader";

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, children, ...props }, ref) => {
    const { padding } = useContext(CardContext);
    const hasPadding = padding !== "none";

    return (
      <div ref={ref} className={twMerge(cardBodyVariants({ hasPadding }), className)} {...props}>
        {children}
      </div>
    );
  },
);

CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ align = "end", className, children, ...props }, ref) => {
    const { padding } = useContext(CardContext);
    const hasPadding = padding !== "none";

    return (
      <div
        ref={ref}
        className={twMerge(cardFooterVariants({ hasPadding, align }), className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

CardFooter.displayName = "CardFooter";
