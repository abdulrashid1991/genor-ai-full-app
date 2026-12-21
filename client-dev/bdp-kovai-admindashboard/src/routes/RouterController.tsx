import { Fragment, useEffect } from "react";
import { USE_MOCK } from "@app/api/config";

interface AuthRouterProps {
  children?: any;
}

function RouterController({ children }: AuthRouterProps) {
  useEffect(() => {
    console.log(
      `%cVersion-${import.meta.env.VITE_VERSION}-B${import.meta.env.VITE_BUILD} (${USE_MOCK ? "mock data" : "live backend"})`,
      "color:#263a5be6; background:white; font-size:16px",
    );
  }, []);

  return <Fragment>{children} </Fragment>;
}

export default RouterController;
