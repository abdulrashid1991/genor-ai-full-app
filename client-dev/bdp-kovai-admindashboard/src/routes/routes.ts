import { ComponentType, LazyExoticComponent } from "react";
import NotFound from "@app/pages/NotFound";
import Overview from "@app/pages/Overview";
import LiveMission from "@app/pages/LiveMission";
import Rules from "@app/pages/Rules";
import Missions from "@app/pages/Missions";

const AppRoutes: AppRoutes[] = [
  {
    path: "/",
    name: "Root",
    to: "/overview",
    type: "COMMON",
  },
  {
    path: "/overview",
    name: "Mission setup",
    component: Overview,
    type: "PRIVATE",
  },
  {
    path: "/live",
    name: "Live mission",
    component: LiveMission,
    type: "PRIVATE",
  },
  {
    path: "/rules",
    name: "Rules",
    component: Rules,
    type: "PRIVATE",
  },
  {
    path: "/missions",
    name: "Missions",
    component: Missions,
    type: "PRIVATE",
  },

  // 404 Not Found
  {
    path: "/404",
    name: "404",
    component: NotFound,
    type: "COMMON",
  },
  {
    path: "*",
    component: NotFound,
    type: "COMMON",
  },
];

export interface AppRoutes {
  type: RouteType;
  path: string;
  key?: string;
  strict?: boolean;
  name?: string;
  component?: LazyExoticComponent<React.ComponentType<any>> | ComponentType<any>;
  to?: string;
  roles?: UserRole[];
}
export type UserRole = "ADMIN" | "EDITOR" | "USER" | "GUEST";
export type RouteType = "PUBLIC" | "PRIVATE" | "COMMON";
export default AppRoutes;
