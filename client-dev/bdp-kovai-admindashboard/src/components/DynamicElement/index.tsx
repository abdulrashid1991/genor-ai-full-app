import { createElement } from "react";
import type { ElementType } from "react";
import type { DynamicElementProps } from "@app/types/app-components";

function DynamicElement<E extends ElementType = "div">({
  as,
  children,
  ...props
}: DynamicElementProps<E>) {
  const Component = as || "div";
  return createElement(Component, props, children);
}

export default DynamicElement;
