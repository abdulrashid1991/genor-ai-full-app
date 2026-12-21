import { forwardRef, Children, Fragment } from "react";
import { twMerge } from "tailwind-merge";
import { ChevronRight } from "lucide-react";
import {
  breadcrumbVariants,
  breadcrumbItemVariants,
  breadcrumbLinkVariants,
  breadcrumbSeparatorVariants,
} from "./breadcrumb.variants";
import type { BreadcrumbProps, BreadcrumbItemProps } from "./breadcrumb.types";

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ separator = <ChevronRight className="w-4 h-4" />, children, className, ...props }, ref) => {
    const childArray = Children.toArray(children);

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={twMerge(breadcrumbVariants(), className)}
        {...props}
      >
        <ol className="flex items-center flex-wrap gap-1">
          {childArray.map((child, index) => (
            <Fragment key={index}>
              {child}
              {index < childArray.length - 1 && (
                <li
                  className={breadcrumbSeparatorVariants()}
                  aria-hidden="true"
                >
                  {separator}
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </nav>
    );
  }
);

Breadcrumb.displayName = "Breadcrumb";

export const BreadcrumbItem = forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  ({ href, current = false, children, className, ...props }, ref) => {
    const content = href ? (
      <a
        href={href}
        className={breadcrumbLinkVariants({ current })}
        aria-current={current ? "page" : undefined}
      >
        {children}
      </a>
    ) : (
      <span aria-current={current ? "page" : undefined}>{children}</span>
    );

    return (
      <li
        ref={ref}
        className={twMerge(breadcrumbItemVariants({ current }), className)}
        {...props}
      >
        {content}
      </li>
    );
  }
);

BreadcrumbItem.displayName = "BreadcrumbItem";
