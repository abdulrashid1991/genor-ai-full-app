import { useEffect } from "react";

export const usePreventBack = (msg?: string) => {
  const path = window.location.pathname + window.location.search;

  const handleBackButton = (event: any) => {
    // Preventing the default behavior of back button
    event.preventDefault();
    window.history.pushState(null, "", path); // Keeps the user on the same page
    msg && alert(msg);
  };
  useEffect(() => {
    // Cleanup event listener on component unmount
    return () => {
      remove();
    };
  }, []);
  const preventBack = () => {
    // Function to run when the back button is pressed

    // Adding a new entry to the browser's history to detect back clicks
    window.history.pushState(null, "", path);
    window.addEventListener("popstate", handleBackButton);
  };
  const remove = () => {
    window.removeEventListener("popstate", handleBackButton);
  };

  return { preventBack, remove };
};
