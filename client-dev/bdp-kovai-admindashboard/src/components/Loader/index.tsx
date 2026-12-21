import { useEffect } from "react";
import "./load.css";
import { DarkLogo, Logo } from "@app/assets/image/Logo";

interface CustomLoaderProps {
  variant?: "light" | "dark";
}

function CustomLoader({ variant = "light" }: CustomLoaderProps) {
  useEffect(() => {
    const head = document.getElementById("header");
    const pageScroll = document.getElementById("page-scroller");

    window.scrollTo({ top: 0, behavior: "smooth" });
    document.body.style.overflow = "hidden";
    if (pageScroll) {
      pageScroll.style.overflowY = "hidden !important";
    }
    if (head) {
      head.style.position = "relative";
    }
    return () => {
      document.body.style = "";
      if (pageScroll) {
        pageScroll.style.overflowY = "auto";
      }
      if (head) {
        head.style.position = "fixed";
      }
    };
  }, []);

  const logoSrc = variant === "dark" ? Logo : DarkLogo;
  const screenClass =
    variant === "dark" ? "load-screen load-screen--dark load-fade-in" : "load-screen load-fade-in";

  return (
    <div className={screenClass} data-testid="custom-loader">
      {/* Logo with rotating ring */}
      <div className="load-screen__logo-wrapper">
        <div className="load-screen__ring" />
        <img src={logoSrc} alt="Loading" className="load-screen__logo" />
      </div>

      {/* Loading dots */}
      <div className="load-screen__dots">
        <span className="load-screen__dot" />
        <span className="load-screen__dot" />
        <span className="load-screen__dot" />
      </div>
    </div>
  );
}

export default CustomLoader;
