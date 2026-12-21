import { Routes as Switch, Route, Navigate } from "react-router";
import { Suspense } from "react";

import { PrivateGuard, PublicGuard, CommonGuard } from "./guards";
import PublicLayout from "@app/layout/PublicLayout";
import MainLayout from "@app/layout/MainLayout";
import CommonLayout from "@app/layout/CommonLayout";
import type { AppRoutes } from "./routes";
import {
  ErrorFallbackCommon,
  AppErrorBoundary,
  ErrorFallbackMain,
  ErrorFallbackPublic,
} from "@app/components/ErrorBoundary";

import { CustomLoader, ScrollToTop } from "@app/components";

export default function BaseRouter({
  appRoutes,
  authenticated,
  userRole,
}: {
  appRoutes: AppRoutes[];
  authenticated: boolean;
  userRole: string;
}) {
  const publicRoutes = appRoutes.filter((r) => r.type === "PUBLIC");
  const privateRoutes = appRoutes.filter((r) => r.type === "PRIVATE");
  const commonRoutes = appRoutes.filter((r) => r.type === "COMMON");
  const firstPath =
    appRoutes.filter((x) => x.path === "/").length === 0 &&
    appRoutes.filter((x) => x.path && !x.to).length > 0
      ? appRoutes.filter((x) => x.path && !x.to)?.[0].path
      : "";

  

  return (
    <Suspense fallback={<CustomLoader />}>
      <ScrollToTop />
      <Switch>
        {/* PUBLIC */}
        <Route element={<PublicGuard firstPath={firstPath} authenticated={authenticated} />}>
          <Route
            element={
              <AppErrorBoundary fallback={<ErrorFallbackPublic />}>
                <PublicLayout />
              </AppErrorBoundary>
            }
          >
            {publicRoutes.map((r) =>
              r.to ? (
                <Route key={r.path} path={r.path} element={<Navigate to={r.to} replace />} />
              ) : (
                <Route key={r.path} path={r.path} element={r.component ? <r.component /> : null} />
              ),
            )}
          </Route>
        </Route>

        {/* PRIVATE + RBAC */}
        <Route
          element={
            <PrivateGuard
              firstPath={firstPath}
              authenticated={authenticated}
              allowedRoles={privateRoutes.flatMap((r) => r.roles || [])}
              userRole={userRole as any}
            />
          }
        >
          <Route
            element={
              <AppErrorBoundary fallback={<ErrorFallbackMain />}>
                <MainLayout />
              </AppErrorBoundary>
            }
          >
            {privateRoutes.map((r) =>
              r.to ? (
                <Route key={r.path} path={r.path} element={<Navigate to={r.to} replace />} />
              ) : (
                <Route key={r.path} path={r.path} element={r.component ? <r.component /> : null} />
              ),
            )}
          </Route>
        </Route>

        {/* COMMON ROUTES */}
        <Route element={<CommonGuard firstPath={firstPath} />}>
          <Route
            element={
              <AppErrorBoundary fallback={<ErrorFallbackCommon />}>
                <CommonLayout />
              </AppErrorBoundary>
            }
          >
            {commonRoutes.map((r) =>
              r.to ? (
                <Route key={r.path} path={r.path} element={<Navigate to={r.to} replace />} />
              ) : (
                <Route key={r.path} path={r.path} element={r.component ? <r.component /> : null} />
              ),
            )}
          </Route>
        </Route>
      </Switch>
    </Suspense>
  );
}
