import { Outlet } from "react-router";

export default function CommonLayout() {
  return (
    <main className="overflow-y-auto h-svh">
      <Outlet />
    </main>
  );
}
