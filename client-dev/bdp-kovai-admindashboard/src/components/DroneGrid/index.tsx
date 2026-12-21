import { Drone as DroneIcon, X, Zap } from "lucide-react";
import type { DroneStatus } from "@app/api/types";
import { DRONE_TYPE_COLOR, STATUS_COLOR } from "@app/constants/colors";

export interface DroneTile {
  key: string;
  name: string;
  type?: string | null;
  status: DroneStatus;
  battery: number;
  /** One line for the tooltip: load, position, capacity. */
  detail?: string;
}

interface DroneGridProps {
  drones: DroneTile[];
  /** With onToggle, a tile is a switch: picked drones are full colour, the rest are faded. */
  isSelected?: (key: string) => boolean;
  onToggle?: (key: string) => void;
  emptyText?: string;
}

const batteryColor = (v: number) => (v > 50 ? "#059669" : v > 20 ? "#d97706" : "#dc2626");

/** One icon per drone: colour is its status, the bar its battery, the dot its type. Many fit on one screen. */
export default function DroneGrid({ drones, isSelected, onToggle, emptyText = "No drones." }: DroneGridProps) {
  if (drones.length === 0) {
    return <div className="text-sm! text-content-secondary! py-6! text-center!">{emptyText}</div>;
  }
  return (
    <div className="grid! gap-2!" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))" }} data-testid="drone-grid">
      {drones.map((d) => {
        const color = STATUS_COLOR[d.status] ?? "#64748b";
        const battery = Math.max(0, Math.min(100, d.battery ?? 0));
        const picked = isSelected ? isSelected(d.key) : true;
        const flying = d.status === "InFlight" || d.status === "Returning";
        const tip = `${d.name}${d.type ? ` · ${d.type}` : ""} · ${d.status} · battery ${battery.toFixed(0)}%${d.detail ? ` · ${d.detail}` : ""}`;
        const body = (
          <>
            <div className="relative! w-8! h-8! rounded-md! flex! items-center! justify-center!" style={{ backgroundColor: `${color}1f`, boxShadow: flying ? `0 0 0 2px ${color}` : undefined }}>
              <DroneIcon className="w-5! h-5!" style={{ color }} />
              {d.type && <span className="absolute! top-0.5! left-0.5! w-1.5! h-1.5! rounded-full!" style={{ backgroundColor: DRONE_TYPE_COLOR[d.type] ?? "#94a3b8" }} />}
              {d.status === "Charging" && <Zap className="absolute! -top-1! -right-1! w-3.5! h-3.5! fill-current!" style={{ color }} />}
              {d.status === "Crashed" && <X className="absolute! -top-1! -right-1! w-4! h-4!" strokeWidth={3} style={{ color }} />}
            </div>
            <div className="w-8! h-1! rounded-full! bg-surface-overlay! overflow-hidden!">
              <div className="h-full! rounded-full! transition-all! duration-300!" style={{ width: `${battery}%`, backgroundColor: batteryColor(battery) }} />
            </div>
            <span className="text-[9px]! leading-tight! text-content-secondary! truncate! max-w-full!">{d.name}</span>
          </>
        );
        const tileClass = `flex! flex-col! items-center! gap-1! p-1! rounded-md! min-w-0! ${picked ? "" : "opacity-30! grayscale!"}`;
        return onToggle ? (
          <button key={d.key} type="button" title={tip} aria-pressed={picked} onClick={() => onToggle(d.key)} className={`${tileClass} hover:bg-surface-elevated! cursor-pointer!`} data-testid={`drone-tile-${d.name}`}>
            {body}
          </button>
        ) : (
          <div key={d.key} title={tip} className={tileClass} data-testid={`drone-tile-${d.name}`}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

/** Status counts that double as a filter: click one to show only those drones. */
export function DroneStatusLegend({ counts, value, onChange }: { counts: Record<string, number>; value: string; onChange: (status: string) => void }) {
  const statuses: DroneStatus[] = ["Idle", "InFlight", "Returning", "Charging", "Parked", "Crashed"];
  return (
    <div className="flex! gap-1.5! flex-wrap!">
      {statuses.map((s) => {
        const on = value === s;
        const color = STATUS_COLOR[s];
        return (
          <button
            key={s}
            type="button"
            onClick={() => onChange(on ? "" : s)}
            className={`flex! items-center! gap-1.5! px-2! h-7! text-xs! rounded-full! border! ${on ? "border-content! bg-surface-elevated!" : "border-border!"}`}
          >
            <span className="w-2! h-2! rounded-full!" style={{ backgroundColor: color }} />
            <span className="text-content-secondary!">{s}</span>
            <b className="text-content!">{counts[s] ?? 0}</b>
          </button>
        );
      })}
    </div>
  );
}
