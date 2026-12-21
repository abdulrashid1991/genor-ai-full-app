import { Navigate, Outlet, useLocation } from "react-router";
import type { UserRole } from "./routes";
import { IsValidArray } from "@app/utils";

export function PrivateGuard({
  authenticated,
  allowedRoles,
  userRole,
  firstPath,
}: {
  firstPath: string;
  authenticated: boolean;
  allowedRoles?: UserRole[];
  userRole: UserRole;
}) {
  const location = useLocation();
  if (!authenticated) return <Navigate to="/overview" replace />;

  if ((!location.pathname || location.pathname === "/") && firstPath)
    return <Navigate to={firstPath} replace />;

  if (allowedRoles && IsValidArray(allowedRoles) && !allowedRoles.includes(userRole))
    return <Navigate to="/404" replace />;

  return <Outlet />;
}

export function PublicGuard({
  firstPath,
  authenticated,
}: {
  firstPath: string;
  authenticated: boolean;
}) {
  const location = useLocation();
  if (authenticated) return <Navigate to={firstPath || "/overview"} replace />;
  if ((!location.pathname || location.pathname === "/") && firstPath)
    return <Navigate to={firstPath} replace />;
  return <Outlet />;
}

export function CommonGuard({ firstPath }: { firstPath: string }) {
  const location = useLocation();
  if ((!location.pathname || location.pathname === "/") && firstPath)
    return <Navigate to={firstPath} replace />;
  return <Outlet />;
}
