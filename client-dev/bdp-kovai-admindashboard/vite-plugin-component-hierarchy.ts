/**
 * Vite Plugin: Component Hierarchy Validator
 *
 * Validates that context-dependent components are used within their required parent components.
 * Runs during Vite build and throws errors if hierarchy rules are violated.
 *
 * Works in both development (npm run start) and production (npm run build).
 */

import type { Plugin } from "vite";
import { parse } from "@babel/parser";
import traverse_ from "@babel/traverse";
import type { NodePath } from "@babel/traverse";
import type * as t from "@babel/types";

// Handle both ESM and CJS exports of @babel/traverse
const traverse = typeof traverse_ === "function" ? traverse_ : (traverse_ as any).default;

interface HierarchyRule {
  [component: string]: string; // component name -> required parent name
}

interface ValidationError {
  file: string;
  line: number;
  column: number;
  component: string;
  requiredParent: string;
  actualParent: string | null;
}

const HIERARCHY_RULES: HierarchyRule = {
  // Tabs components
  TabsList: "Tabs",
  // TabsTrigger can be in either Tabs or TabsList (TabsList is more specific)
  // Comment out to avoid false positives - TabsTrigger works correctly in TabsList
  // TabsTrigger: "Tabs",
  TabsContent: "Tabs",

  // Accordion components
  AccordionItem: "Accordion",
  AccordionTrigger: "AccordionItem",
  AccordionContent: "AccordionItem",

  // Modal components (optional structure components)
  ModalHeader: "Modal",
  ModalBody: "Modal",
  ModalFooter: "Modal",
};

export function componentHierarchyValidator(): Plugin {
  return {
    name: "vite-plugin-component-hierarchy",
    enforce: "pre", // Run before other plugins (including React)

    transform(code: string, id: string) {
      // Only check .tsx and .jsx files
      if (!id.match(/\.(tsx|jsx)$/)) {
        return null;
      }

      // Skip node_modules
      if (id.includes("node_modules")) {
        return null;
      }

      const errors: ValidationError[] = [];

      try {
        // Parse the code into AST
        const ast = parse(code, {
          sourceType: "module",
          plugins: ["typescript", "jsx"],
        });

        // Traverse the AST and validate component hierarchy
        traverse(ast, {
          JSXElement(path: NodePath<t.JSXElement>) {
            const tagName = getJSXElementName(path.node.openingElement);

            if (!tagName) return;

            // Check if this component requires a parent
            const requiredParent = HIERARCHY_RULES[tagName];
            if (!requiredParent) return;

            // Check if the required parent exists anywhere in the ancestor tree
            const hasRequiredParent = hasAncestorComponent(path, requiredParent);

            // If required parent not found, record error
            if (!hasRequiredParent) {
              const actualParent = findJSXParent(path); // For error reporting
              errors.push({
                file: id,
                line: path.node.loc?.start.line || 0,
                column: path.node.loc?.start.column || 0,
                component: tagName,
                requiredParent,
                actualParent,
              });
            }
          },
        });
      } catch (err) {
        // If parsing fails, let other tools handle it
        return null;
      }

      // If errors found, throw to fail build
      if (errors.length > 0) {
        const errorMessage = formatErrors(errors);
        this.error(errorMessage);
      }

      return null;
    },
  };
}

/**
 * Get the name of a JSX element
 * Handles: <Button>, <Tabs.Content>, etc.
 */
function getJSXElementName(openingElement: t.JSXOpeningElement): string | null {
  const { name } = openingElement;

  if (name.type === "JSXIdentifier") {
    return name.name;
  }

  if (name.type === "JSXMemberExpression") {
    return getMemberExpressionName(name);
  }

  return null;
}

/**
 * Convert JSX member expression to string
 * Example: Tabs.Content -> "Tabs.Content"
 */
function getMemberExpressionName(node: t.JSXMemberExpression): string {
  const parts: string[] = [];

  let current: t.JSXMemberExpression | t.JSXIdentifier = node;

  while (current.type === "JSXMemberExpression") {
    parts.unshift(current.property.name);
    current = current.object;
  }

  if (current.type === "JSXIdentifier") {
    parts.unshift(current.name);
  }

  return parts.join(".");
}

/**
 * Find if a specific parent component exists anywhere in the ancestor tree
 * Searches up the tree until finding the required parent or hitting a boundary
 */
function hasAncestorComponent(path: NodePath<t.JSXElement>, requiredParent: string): boolean {
  let parent = path.parentPath as NodePath | null;

  while (parent) {
    // Check if this is a JSX element
    if (parent.isJSXElement()) {
      const parentName = getJSXElementName((parent.node as t.JSXElement).openingElement);

      // Found the required parent!
      if (parentName === requiredParent) {
        return true;
      }

      // Continue searching up the tree
      // Don't stop at first JSX element - keep looking
    }

    // Skip through JSX expressions, fragments, conditionals
    if (
      parent.isJSXExpressionContainer() ||
      parent.isJSXFragment() ||
      parent.isJSXAttribute() ||
      parent.isConditionalExpression() ||
      parent.isLogicalExpression() ||
      parent.isCallExpression()
    ) {
      parent = parent.parentPath as NodePath | null;
      continue;
    }

    // Stop at function/component boundaries
    if (
      parent.isFunctionDeclaration() ||
      parent.isFunctionExpression() ||
      parent.isArrowFunctionExpression() ||
      parent.isClassMethod()
    ) {
      break;
    }

    parent = parent.parentPath as NodePath | null;
  }

  return false;
}

/**
 * Find the immediate parent JSX component (for error reporting)
 */
function findJSXParent(path: NodePath<t.JSXElement>): string | null {
  let parent = path.parentPath as NodePath | null;

  while (parent) {
    // Found a parent JSX element - return it
    if (parent.isJSXElement()) {
      return getJSXElementName((parent.node as t.JSXElement).openingElement);
    }

    // Skip through JSX expressions, fragments, conditionals
    if (
      parent.isJSXExpressionContainer() ||
      parent.isJSXFragment() ||
      parent.isJSXAttribute() ||
      parent.isConditionalExpression() ||
      parent.isLogicalExpression() ||
      parent.isCallExpression()
    ) {
      parent = parent.parentPath as NodePath | null;
      continue;
    }

    // Stop at function/component boundaries
    if (
      parent.isFunctionDeclaration() ||
      parent.isFunctionExpression() ||
      parent.isArrowFunctionExpression() ||
      parent.isClassMethod()
    ) {
      break;
    }

    parent = parent.parentPath as NodePath | null;
  }

  return null;
}

/**
 * Format validation errors into readable message
 */
function formatErrors(errors: ValidationError[]): string {
  const messages = errors.map((err) => {
    const fileName = err.file.replace(/\\/g, "/").split("/").pop() || err.file;

    return (
      `\n⛔ BDC Component Hierarchy Violation:\n\n` +
      `  File: ${fileName}\n` +
      `  Line: ${err.line}:${err.column}\n\n` +
      `  Component: <${err.component}>\n` +
      `  Required Parent: <${err.requiredParent}>\n` +
      `  Actual Parent: ${err.actualParent || "none"}\n\n` +
      `  Fix: Wrap <${err.component}> with <${err.requiredParent}> component\n\n` +
      `  Example:\n` +
      `    <${err.requiredParent}>\n` +
      `      <${err.component}>...</${err.component}>\n` +
      `    </${err.requiredParent}>\n`
    );
  });

  return messages.join("\n" + "─".repeat(60) + "\n");
}
