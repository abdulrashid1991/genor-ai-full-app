import { useState } from "react";
import { Row, Text } from "@app/ui";
import Collapsible from "@app/components/Collapsible";
import { PackagePlus, PackageCheck, Flame, Ban, BatteryWarning, ShieldAlert } from "lucide-react";
import { useAppSelector } from "@app/redux/store";
import type { SimEventType } from "@app/api";

const META: Record<string, { label: string; color: string; icon: any }> = {
  PICKED_UP: { label: "Pickup", color: "#2563eb", icon: PackagePlus },
  DELIVERED: { label: "Delivered", color: "#059669", icon: PackageCheck },
  CRASHED: { label: "Crash", color: "#dc2626", icon: Flame },
  PICKUP_REFUSED: { label: "Pickup refused", color: "#d97706", icon: Ban },
  CHARGE_REFUSED: { label: "Charge refused", color: "#d97706", icon: BatteryWarning },
  DRONE_WATCH: { label: "Drone watch", color: "#7c3aed", icon: ShieldAlert },
};
const FILTERS: (SimEventType | "")[] = ["", "PICKED_UP", "DELIVERED", "CRASHED", "PICKUP_REFUSED", "CHARGE_REFUSED", "DRONE_WATCH"];

export default function EventFeed() {
  const feed = useAppSelector((s) => s.Mission.feed);
  const [type, setType] = useState<string>("");
  const rows = type ? feed.filter((e) => e.type === type) : feed;

  return (
    <Collapsible
      title="Event feed"
      summary={`${feed.length} events`}
      testId="event-feed"
      actions={
        <Row className="gap-1! flex-wrap!">
          {FILTERS.map((f) => (
            <button
              key={f || "all"}
              onClick={() => setType(f)}
              className={`px-2! h-7! text-xs! rounded! border! ${type === f ? "bg-brand! text-content-inverse! border-brand!" : "border-border! text-content-secondary! hover:bg-surface-elevated!"}`}
            >
              {f ? META[f].label : "All"} {f ? `(${feed.filter((e) => e.type === f).length})` : `(${feed.length})`}
            </button>
          ))}
        </Row>
      }
    >
      <div className="max-h-[280px]! overflow-y-auto! font-mono! text-xs!">
        {rows.length === 0 && <Text className="text-sm! text-content-secondary! py-6! text-center! font-primary!">No events yet. Press Play or Step.</Text>}
        {rows.map((e) => {
          const m = META[e.type];
          const Icon = m.icon;
          return (
            <div key={e.key} className="flex! items-center! gap-2! py-1! border-b! border-border-subtle!">
              <span className="text-content-muted! w-14!">t={e.tick}</span>
              <Icon className="w-3.5! h-3.5! flex-shrink-0!" style={{ color: m.color }} />
              <span className="font-semibold! w-28!" style={{ color: m.color }}>{m.label}</span>
              <span className="text-content!">{e.drone}</span>
              {e.verdict && <span className="font-semibold! text-content!">{e.verdict}{e.asked ? ` (${e.asked})` : ""}</span>}
              {e.order_id != null && <span className="text-content-secondary!">order #{e.order_id}</span>}
              {e.position && <span className="text-content-secondary!">at ({e.position[0].toFixed(1)}, {e.position[1].toFixed(1)})</span>}
              {e.reason && <span className="text-content-secondary!">· {e.reason}</span>}
            </div>
          );
        })}
      </div>
    </Collapsible>
  );
}
