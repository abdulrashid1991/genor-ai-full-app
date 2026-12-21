import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button, Text } from "@app/ui";
import { Radar } from "lucide-react";
import PageShell from "@app/components/PageShell";
import { api, type DeliveryOrder, type Drone } from "@app/api";
import { useAppDispatch, useAppSelector } from "@app/redux/store";
import { clearMission } from "@app/redux/Mission/missionSlice";
import ClearStep from "./components/ClearStep";
import DronesStep from "./components/DronesStep";
import OrdersStep from "./components/OrdersStep";
import MissionConfigForm from "./components/MissionConfigForm";

/**
 * Mission setup, one page, top to bottom: clear old data, drones, deliveries, start run.
 * Data that an earlier mission flew must be cleared first; until then the other steps are locked.
 * While a mission is live, only the link to it and the clear step are shown.
 */
export default function Overview() {
  const dispatch = useAppDispatch();
  const mission = useAppSelector((s) => s.Mission.mission);
  const live = mission?.status === "Running";
  const [drones, setDrones] = useState<Drone[]>([]);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [d, o] = await Promise.all([api.searchDrones(), api.searchDeliveryOrders()]);
      setDrones(d.items);
      setOrders(o.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Flown before: an order that left Pending, or a drone that is not sitting at the hub with a full battery.
  const used = orders.some((o) => o.status !== "Pending") || drones.some((d) => d.status !== "Idle" || d.battery_percent < 100 || (d.last_tick ?? 0) > 0);
  const locked = used ? "Clear old data in step 1 first." : undefined;

  const cleared = () => {
    dispatch(clearMission());
    load();
  };

  return (
    <PageShell title="Mission setup" subtitle="Clear old data, add drones and deliveries, then start the run." testId="overview-page">
      {live && (
        <div className="bg-surface! border! border-border! rounded-md! p-4! flex! items-center! gap-3! flex-wrap!" data-testid="live-banner">
          <Radar className="w-6! h-6! text-info!" />
          <Text className="text-sm! text-content! flex-1!">
            <b>{mission.mission_name}</b> is live at tick {mission.current_tick}. Setup opens again when it ends, or clear it below to stop it.
          </Text>
          <Link to="/live">
            <Button variant="primary" className="h-9! px-4! rounded-md!">Go to live mission</Button>
          </Link>
        </div>
      )}
      <ClearStep droneCount={drones.length} orderCount={orders.length} used={used} running={live} onCleared={cleared} />
      {!live && (
        <>
          <DronesStep drones={drones} loading={loading} locked={locked} onChanged={load} />
          <OrdersStep orders={orders} loading={loading} locked={locked} onChanged={load} />
          <MissionConfigForm droneCount={drones.length} orderCount={orders.length} locked={locked} />
        </>
      )}
    </PageShell>
  );
}

// bde_kovai_page_overview_001_version: 1.0.0
