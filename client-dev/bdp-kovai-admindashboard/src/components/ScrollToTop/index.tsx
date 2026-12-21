import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/**
 * Find any scrollable container in the entire DOM tree
 * Searches all elements with overflow: auto/scroll
 */
const findScrollableContainer = (): HTMLElement | null => {
  // First, check for app-scroller (backward compatibility)
  const appScroller = document.getElementById("app-scroller");
  if (appScroller) return appScroller;

  // Search all elements in the DOM
  const allElements = document.querySelectorAll("*");

  for (let i = 0; i < allElements.length; i++) {
    const element = allElements[i] as HTMLElement;

    // Skip non-element nodes
    if (!element || element.nodeType !== Node.ELEMENT_NODE) continue;

    const style = window.getComputedStyle(element);
    const isScrollable =
      style.overflow === "auto" ||
      style.overflow === "scroll" ||
      style.overflowY === "auto" ||
      style.overflowY === "scroll";

    // Check if element is actually scrollable (has scrollable content)
    if (isScrollable && element.scrollHeight > element.clientHeight) {
      return element;
    }
  }

  return null;
};

export default function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // Only scroll on forward navigation (not on browser back/forward)
    if (navigationType === "PUSH") {
      // Find scrollable container dynamically on every route change
      const container = findScrollableContainer();

      // Scroll the container or window
      if (container) {
        container.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    }
  }, [pathname, navigationType]);

  return null;
}
