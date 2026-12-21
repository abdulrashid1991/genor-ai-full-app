import { useState } from "react";
import { Link, useLocation } from "react-router";
import { Stack, Button, Text } from "@app/ui";
import { LayoutGrid, Radar, SlidersHorizontal, History, Menu, X, Database, Plane } from "lucide-react";
import { USE_MOCK } from "@app/api/config";
import { cn } from "@app/utils/cn";

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { label: "Setup", path: "/overview", icon: LayoutGrid },
  { label: "Live mission", path: "/live", icon: Radar },
  { label: "Rules", path: "/rules", icon: SlidersHorizontal },
  { label: "Missions", path: "/missions", icon: History },
];

export default function AdminNavigation() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        className="fixed! top-4! left-4! z-50! md:hidden! bg-surface! border! border-border! p-2! rounded-md! shadow-sm! hover:bg-surface-elevated! transition-colors!"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="admin-nav-toggle"
      >
        {isOpen ? <X className="w-4! h-4! text-content!" /> : <Menu className="w-4! h-4! text-content!" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed! top-0! left-0! h-screen! w-[200px]! z-40!",
          "bg-surface! border-r! border-border!",
          "transform! transition-transform! duration-200! ease-in-out!",
          "flex! flex-col!",
          isOpen ? "translate-x-0!" : "-translate-x-full!",
          "md:translate-x-0!"
        )}
        data-testid="admin_nav_001"
      >
        {/* Logo Section */}
        <div className="h-[73px]! flex! items-center! px-4! border-b! border-border! flex-shrink-0!">
          <div className="flex! items-center! gap-2!">
            <div className="w-8! h-8! rounded-md! bg-brand-accent! text-content-inverse! flex! items-center! justify-center!">
              <Plane className="w-4! h-4!" />
            </div>
            <div className="leading-tight!">
              <Text className="text-sm! font-bold! text-content! font-display!">KovaiDelivery</Text>
              <Text className="text-xs! text-content-secondary!">Mission control</Text>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1! p-3! overflow-y-auto!">
          <Stack className="gap-1!">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex! items-center! gap-3! px-3! py-2! rounded-md! text-sm! transition-colors! duration-200!",
                    isActive
                      ? "bg-brand-accent/10! text-brand-accent! border-l-4! border-brand-accent! font-medium!"
                      : "text-content-secondary! hover:bg-surface-elevated! hover:text-content!"
                  )}
                  onClick={() => setIsOpen(false)}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="w-4! h-4! flex-shrink-0!" />
                  <span className="truncate!">{item.label}</span>
                </Link>
              );
            })}
          </Stack>
        </nav>

        {/* Data source */}
        <div className="p-3! border-t! border-border! flex-shrink-0!">
          <div className="flex! items-center! gap-3! p-2! rounded-md! bg-surface-elevated!" data-testid="data-source">
            <Database className={cn("w-4! h-4!", USE_MOCK ? "text-warning!" : "text-success!")} />
            <div className="flex-1! min-w-0!">
              <Text className="text-xs! font-medium! text-content! truncate!">{USE_MOCK ? "Mock data" : "Live backend"}</Text>
              <Text className="text-xs! text-content-secondary! truncate!">VITE_USE_MOCK={String(USE_MOCK)}</Text>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed! inset-0! bg-surface-inverse/20! z-30! md:hidden!"
          onClick={() => setIsOpen(false)}
          data-testid="admin-nav-overlay"
        />
      )}
    </>
  );
}

// bde_kovai_component_admin_nav_001_version: 1.0.0
