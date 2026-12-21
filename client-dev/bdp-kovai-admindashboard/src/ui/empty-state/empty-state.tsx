import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { Inbox } from "lucide-react";
import {
  emptyStateVariants,
  emptyStateIconVariants,
  emptyStateTitleVariants,
  emptyStateDescriptionVariants,
} from "./empty-state.variants";
import type { EmptyStateProps } from "./empty-state.types";

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      icon,
      title = "No data",
      description,
      action,
      size = "md",
      className,
      children,
      ...props
    },
    ref
  ) => {
    const IconElement = icon || <Inbox />;

    return (
      <div
        ref={ref}
        className={twMerge(emptyStateVariants({ size }), className)}
        {...props}
      >
        <div className={emptyStateIconVariants({ size })}>{IconElement}</div>
        {title && (
          <h3 className={emptyStateTitleVariants({ size })}>{title}</h3>
        )}
        {description && (
          <p className={emptyStateDescriptionVariants({ size })}>
            {description}
          </p>
        )}
        {action && <div className="mt-2">{action}</div>}
        {children}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";
