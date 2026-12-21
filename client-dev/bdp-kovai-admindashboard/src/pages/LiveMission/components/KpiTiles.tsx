import { Grid } from "@app/ui";
import { Clock, PackageCheck, Gauge, Flame, Route, BatteryLow, Sparkles } from "lucide-react";
import StatCard from "@app/components/StatCard";
import { useAppSelector } from "@app/redux/store";
import { num, pct } from "@app/utils/format";

export default function KpiTiles() {
  const mission = useAppSelector((s) => s.Mission.mission);
  const state = useAppSelector((s) => s.Mission.state);
  if (!mission || !state) return null;
  const total = state.mission.order_count;
  const deliveries = state.stats.deliveries;
  const efficiency = state.stats.distance_traveled / Math.max(1, state.stats.battery_used);

  return (
    <Grid className="grid-cols-2! md:grid-cols-4! xl:grid-cols-7! gap-3!" data-testid="kpi-tiles">
      <StatCard label="Tick" value={state.time} icon={Clock} />
      <StatCard label="Deliveries / total" value={`${deliveries} / ${total}`} icon={PackageCheck} iconBgColor="bg-success/10" iconColor="text-success" />
      <StatCard label="Service level" value={pct(deliveries / Math.max(1, total))} icon={Gauge} iconBgColor="bg-info/10" iconColor="text-info" />
      <StatCard label="Crashes" value={Object.values(state.drones).filter((d) => d.status === "CRASHED").length} icon={Flame} iconBgColor="bg-error/10" iconColor="text-error" />
      <StatCard label="Distance" value={num(state.stats.distance_traveled, 0)} icon={Route} iconBgColor="bg-info/10" iconColor="text-info" />
      <StatCard label="Battery used %" value={num(state.stats.battery_used, 0)} icon={BatteryLow} iconBgColor="bg-warning/10" iconColor="text-warning" />
      <StatCard label="Efficiency score" value={efficiency.toFixed(2)} icon={Sparkles} />
    </Grid>
  );
}
