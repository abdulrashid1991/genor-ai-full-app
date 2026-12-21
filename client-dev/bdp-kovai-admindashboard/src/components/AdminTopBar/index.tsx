import { Link } from "react-router";
import { Row, Text } from "@app/ui";
import { ChevronRight, CloudLightning, Wind, Sun } from "lucide-react";
import { useAppSelector } from "@app/redux/store";
import { cn } from "@app/utils/cn";

interface AdminTopBarProps {
  breadcrumbs?: string[];
}

export default function AdminTopBar({ breadcrumbs = [] }: AdminTopBarProps) {
  const mission = useAppSelector((s) => s.Mission.mission);
  const state = useAppSelector((s) => s.Mission.state);
  const playing = useAppSelector((s) => s.Mission.playing);
  const weather = state?.weather;
  const WeatherIcon = weather === "STORMY" ? CloudLightning : weather === "WINDY" ? Wind : Sun;

  return (
    <header
      className="fixed! top-0! left-0! md:left-[200px]! right-0! h-16! bg-surface! border-b! border-border! z-30!"
      data-testid="admin_topbar_001"
    >
      <div className="h-full! px-4! md:px-6! pl-16! md:pl-6! flex! items-center! justify-between! gap-4!">
        {/* Left: Breadcrumbs */}
        <div className="flex! items-center! gap-2! min-w-0! flex-1!">
          <Link to="/overview" className="text-content-secondary! hover:text-content! text-sm! transition-colors!">
            Home
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex! items-center! gap-2!">
              <ChevronRight className="w-3! h-3! text-content-secondary!" />
              <Text className="text-sm! text-content! font-medium! truncate!">{crumb}</Text>
            </div>
          ))}
        </div>

        {/* Right: the running mission */}
        {mission && state ? (
          <Link to="/live" className="flex-shrink-0!" data-testid="topbar-mission">
            <Row className="gap-3! items-center! px-3! py-1.5! rounded-md! border! border-border! hover:bg-surface-elevated!">
              <span
                className={cn("w-2! h-2! rounded-full!", playing ? "bg-success! animate-pulse!" : "bg-content-muted!")}
              />
              <Text className="text-sm! font-medium! text-content! hidden! sm:block! max-w-[180px]! truncate!">
                {mission.mission_name}
              </Text>
              <Text className="text-sm! text-content-secondary! font-mono!">t={state.time}</Text>
              <WeatherIcon
                className={cn(
                  "w-4! h-4!",
                  weather === "STORMY" ? "text-[#7c3aed]!" : weather === "WINDY" ? "text-warning!" : "text-success!",
                )}
              />
            </Row>
          </Link>
        ) : (
          <Text className="text-sm! text-content-secondary!">No mission running</Text>
        )}
      </div>
    </header>
  );
}

// bde_kovai_component_admin_topbar_001_version: 1.0.0
