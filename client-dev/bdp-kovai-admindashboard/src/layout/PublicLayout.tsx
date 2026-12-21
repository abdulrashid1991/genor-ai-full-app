import { Outlet } from "react-router";

const PublicLayout = () => {
  return (
    <section className="overflow-y-auto h-svh">
      <Outlet />
    </section>
  );
};

export default PublicLayout;
