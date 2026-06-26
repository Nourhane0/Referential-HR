import { Outlet, createRootRoute } from "@tanstack/react-router";
import { Sidebar } from "@/components/Sidebar";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-background p-8 ml-[260px]">
        <Outlet />
      </main>
    </div>
  );
}
