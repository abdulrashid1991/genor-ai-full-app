import { useLayoutEffect, useRef } from "react";
import { Outlet } from "react-router";

function MainLayout() {
  const containerRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const container = document.getElementById("page-scroller");
    containerRef.current = container;

    const header = document.getElementById("header");
    if (header) header.style.boxShadow = "none";

    const scrollAttach = () => {
      const scrollTop = container?.scrollTop ?? 0;
      if (header) {
        header.style.boxShadow = scrollTop < 5 ? "none" : "-2px 6px 14px -6px #0000003b";
      }
    };

    if (container) {
      container.addEventListener("scroll", scrollAttach);
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", scrollAttach);
      }
    };
  }, []);
  return (
    <main id="page-scroller" className="overflow-y-auto h-svh">
      {/* <Sidebar> */}
      <Outlet />
      {/* </Sidebar> */}
    </main>
  );
}
export default MainLayout;
