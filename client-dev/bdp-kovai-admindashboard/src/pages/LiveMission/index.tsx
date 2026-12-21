import { Link } from "react-router";
import { Button, Text } from "@app/ui";
import { Radar } from "lucide-react";
import PageShell from "@app/components/PageShell";
import { useAppSelector } from "@app/redux/store";
import WeatherBanner from "./components/WeatherBanner";
import ClockControls from "./components/ClockControls";
import KpiTiles from "./components/KpiTiles";
import MissionMap from "./components/MissionMap";
import DroneList from "./components/DroneList";
import EventFeed from "./components/EventFeed";
import RejectedOrders from "./components/RejectedOrders";

export default function LiveMission() {
  const mission = useAppSelector((s) => s.Mission.mission);
  const state = useAppSelector((s) => s.Mission.state);

  if (!mission || !state) {
    return (
      <PageShell title="Live mission" testId="live-page">
        <div className="bg-surface! border! border-border! rounded-md! p-10! flex! flex-col! items-center! gap-3! text-center!">
          <Radar className="w-10! h-10! text-content-muted!" />
          <Text className="text-lg! font-semibold! text-content!">No mission running</Text>
          <Text className="text-sm! text-content-secondary! max-w-md!">
            Add drones and deliveries on the Setup page and press Start run. The dashboard runs the clock from here.
          </Text>
          <Link to="/overview">
            <Button variant="primary" className="h-9! px-4! rounded-md!">Go to Setup</Button>
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Live mission"
      subtitle={`${mission.mission_name} · ${mission.drone_count} drones · ${mission.order_count} orders · seed ${mission.seed}`}
      testId="live-page"
    >
      <WeatherBanner weather={state.weather} tick={state.time} />
      <ClockControls />
      <KpiTiles />
      <MissionMap state={state} />
      <RejectedOrders />
      <EventFeed />
      <DroneList state={state} />
    </PageShell>
  );
}

// bde_kovai_page_live_mission_001_version: 1.0.0
