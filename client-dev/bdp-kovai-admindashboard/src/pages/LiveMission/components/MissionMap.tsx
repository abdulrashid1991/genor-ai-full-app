import { useMemo, useState } from "react";
import { Drone as DroneIcon } from "lucide-react";
import { Row, Text } from "@app/ui";
import type { SimState } from "@app/api";
import { categoryOf } from "@app/api/autopilot";
import { STATUS_COLOR } from "@app/constants/colors";
import { useAppSelector } from "@app/redux/store";
import { droneStatus } from "@app/utils/format";
import { cn } from "@app/utils/cn";

const R = 22; // grid is about -20..20; leave a margin
const S = 20; // pixels per unit

/** World (x, y) to SVG coordinates; y points up on the map. */
const px = (x: number) => (x + R) * S;
const py = (y: number) => (R - y) * S;

const CATEGORIES = ["Medical", "Urgent", "Express", "Fragile", "Standard"];
const WAITING = "#475569";
const WAITING_STORM = "#c7d2fe";
const ON_THE_WAY = STATUS_COLOR.InFlight;
const PARKED = STATUS_COLOR.Parked;

/** A delivery's symbol. The shape is its category, so one colour can show its state: cross, triangle, diamond, square, dot. */
function CategoryMark({ category, x, y, color, r = 5 }: { category: string; x: number; y: number; color: string; r?: number }) {
  switch (category) {
    case "Medical":
      return (
        <g fill={color}>
          <rect x={x - r} y={y - r / 3} width={2 * r} height={(2 * r) / 3} />
          <rect x={x - r / 3} y={y - r} width={(2 * r) / 3} height={2 * r} />
        </g>
      );
    case "Urgent":
      return <polygon points={`${x},${y - r} ${x + r},${y + r * 0.8} ${x - r},${y + r * 0.8}`} fill={color} />;
    case "Express":
      return <polygon points={`${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`} fill={color} />;
    case "Fragile":
      return <rect x={x - r * 0.8} y={y - r * 0.8} width={r * 1.6} height={r * 1.6} fill="none" stroke={color} strokeWidth={2} />;
    default:
      return <circle cx={x} cy={y} r={r * 0.7} fill={color} />;
  }
}

const atHubPos = (pos: [number, number] | number[]) => Math.abs(pos[0]) < 1e-6 && Math.abs(pos[1]) < 1e-6;

export default function MissionMap({ state }: { state: SimState }) {
  const [hover, setHover] = useState<string | null>(null);
  const parkedNames = useAppSelector((s) => s.Mission.decisions?.parked_drones);
  // Rejected orders stay in the simulator's pending list for good; they are listed in their own section, not drawn here.
  const rejectedList = useAppSelector((s) => s.Mission.rejected);
  const rejected = useMemo(() => new Set(rejectedList.map((o) => o.ref)), [rejectedList]);
  const stormy = state.weather === "STORMY";
  const carrying = useMemo(() => new Map(state.in_flight_orders.map((o) => [o.drone, o])), [state]);
  const drones = Object.entries(state.drones);
  const size = R * 2 * S;
  const waiting = stormy ? WAITING_STORM : WAITING;
  // Parked: left at the last stop of a one-way trip. Until a tick has told us which, an idle, empty drone away from the hub counts.
  const isParked = (name: string) => {
    const d = state.drones[name];
    if (!d || d.status === "CRASHED" || atHubPos(d.pos)) return false;
    return parkedNames ? parkedNames.includes(name) : d.status === "IDLE" && !carrying.has(name) && d.load < 1e-9;
  };

  return (
    <div className={cn("bg-surface! border! border-border! rounded-md! p-3! relative!", stormy && "border-[#7c3aed]!")} data-testid="mission-map">
      <Row className="justify-between! items-center! mb-2! flex-wrap! gap-2!">
        <Text className="text-base! font-semibold! text-content!">Grid</Text>
        <Row className="gap-3! flex-wrap! text-xs! text-content-secondary! items-center!" data-testid="map-legend">
          {CATEGORIES.map((k) => (
            <span key={k} className="flex! items-center! gap-1!">
              <svg width={14} height={14} viewBox="0 0 14 14">
                <CategoryMark category={k} x={7} y={7} color={WAITING} />
              </svg>
              {k}
            </span>
          ))}
          <span className="text-border-strong!">|</span>
          <span className="flex! items-center! gap-1!">
            <span className="w-2.5! h-2.5! inline-block!" style={{ backgroundColor: WAITING }} /> Waiting
          </span>
          <span className="flex! items-center! gap-1!">
            <span className="w-2.5! h-2.5! inline-block!" style={{ backgroundColor: ON_THE_WAY }} /> On the way
          </span>
          <span className="text-border-strong!">|</span>
          <span className="flex! items-center! gap-1!">
            <span className="w-2.5! h-2.5! rounded-full! inline-block!" style={{ backgroundColor: STATUS_COLOR.InFlight }} /> Flying out
          </span>
          <span className="flex! items-center! gap-1!">
            <span className="w-2.5! h-2.5! rounded-full! inline-block!" style={{ backgroundColor: STATUS_COLOR.Returning }} /> Flying home
          </span>
          <span className="flex! items-center! gap-1!">
            <DroneIcon className="w-3.5! h-3.5!" style={{ color: PARKED }} /> Parked after a one-way trip
          </span>
          <span className="flex! items-center! gap-1!">
            <b style={{ color: STATUS_COLOR.Crashed }}>✕</b> Crashed
          </span>
        </Row>
      </Row>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full! h-auto! max-h-[640px]! rounded!" style={{ background: stormy ? "#1e1b4b" : "#f8fafc" }}>
        {/* grid lines */}
        {Array.from({ length: 2 * R + 1 }, (_, i) => i - R).map((v) => (
          <g key={v} stroke={stormy ? "#312e81" : v === 0 ? "#cbd5e1" : "#eef2f7"} strokeWidth={v % 5 === 0 ? 1 : 0.5}>
            <line x1={px(v)} y1={0} x2={px(v)} y2={size} />
            <line x1={0} y1={py(v)} x2={size} y2={py(v)} />
          </g>
        ))}
        {[-20, -10, 10, 20].map((v) => (
          <g key={`l${v}`} fill={stormy ? "#a5b4fc" : "#94a3b8"} fontSize={10}>
            <text x={px(v) + 2} y={py(0) - 3}>{v}</text>
            <text x={px(0) + 3} y={py(v) - 3}>{v}</text>
          </g>
        ))}

        {/* routes: solid to the next delivery, dashed for the flight home. A parked drone has no route. */}
        {drones.map(([name, d]) => {
          if (d.status === "CRASHED" || atHubPos(d.pos) || isParked(name)) return null;
          const o = carrying.get(name);
          if (o) return <line key={`t${name}`} x1={px(d.pos[0])} y1={py(d.pos[1])} x2={px(o.destination[0])} y2={py(o.destination[1])} stroke={ON_THE_WAY} strokeWidth={1.2} strokeOpacity={0.7} />;
          return <line key={`t${name}`} x1={px(d.pos[0])} y1={py(d.pos[1])} x2={px(0)} y2={py(0)} stroke={STATUS_COLOR.Returning} strokeWidth={1} strokeDasharray="4 3" strokeOpacity={0.6} />;
        })}

        {/* deliveries still to make: waiting ones in one colour, the ones on a drone in the route colour. Delivered ones are not drawn. */}
        {state.pending_orders.filter((o) => !rejected.has(o.id)).map((o) => (
          <g key={`p${o.id}`}>
            <CategoryMark category={categoryOf(o.text)} x={px(o.destination[0])} y={py(o.destination[1])} color={waiting} />
            <title>{`#${o.id} ${o.text} · ${o.mass} kg · waiting`}</title>
          </g>
        ))}
        {state.in_flight_orders.map((o) => (
          <g key={`f${o.id}`}>
            <circle cx={px(o.destination[0])} cy={py(o.destination[1])} r={9} fill="none" stroke={ON_THE_WAY} strokeWidth={1} strokeOpacity={0.5} />
            <CategoryMark category={categoryOf(o.text)} x={px(o.destination[0])} y={py(o.destination[1])} color={ON_THE_WAY} />
            <title>{`#${o.id} ${o.text} · carried by ${o.drone}`}</title>
          </g>
        ))}

        {/* hub */}
        <g>
          <circle cx={px(0)} cy={py(0)} r={14} fill={stormy ? "#312e81" : "#e2e8f0"} stroke={stormy ? "#a5b4fc" : "#475569"} strokeWidth={2} />
          <text x={px(0)} y={py(0) + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill={stormy ? "#e0e7ff" : "#334155"}>HUB</text>
        </g>

        {/* drones: a dot while flying, a highlighted drone icon once parked, a cross when crashed */}
        {drones.map(([name, d]) => {
          const st = droneStatus(d);
          const x = px(d.pos[0]);
          const y = py(d.pos[1]);
          if (atHubPos(d.pos) && st !== "Crashed" && hover !== name) return null; // drones at the hub are counted in the hub badge
          const parked = isParked(name);
          return (
            <g key={name} onMouseEnter={() => setHover(name)} onMouseLeave={() => setHover(null)} data-testid={parked ? "parked-drone" : undefined}>
              {st === "Crashed" ? (
                <text x={x} y={y + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={STATUS_COLOR.Crashed}>✕</text>
              ) : parked ? (
                <>
                  <circle cx={x} cy={y} r={hover === name ? 12 : 10} fill={PARKED} fillOpacity={0.18} stroke={PARKED} strokeWidth={1.5} />
                  <DroneIcon x={x - 7} y={y - 7} width={14} height={14} color={PARKED} strokeWidth={2.2} />
                </>
              ) : (
                <circle cx={x} cy={y} r={hover === name ? 7 : 5} fill={STATUS_COLOR[st === "Idle" ? "InFlight" : st]} stroke="#fff" strokeWidth={1.5} />
              )}
              <title>{`${name} · ${parked ? "Parked after a one-way trip" : st} · ${d.bat}% · load ${d.load}/${d.capacity} kg`}</title>
            </g>
          );
        })}

        {/* hub badge: drones at the hub */}
        {(() => {
          const home = drones.filter(([, d]) => atHubPos(d.pos) && d.status !== "CRASHED");
          const charging = home.filter(([, d]) => d.status === "CHARGING").length;
          return (
            <g>
              <rect x={px(0) + 16} y={py(0) - 26} width={98} height={20} rx={4} fill={stormy ? "#312e81" : "#fff"} stroke={stormy ? "#6366f1" : "#cbd5e1"} />
              <text x={px(0) + 22} y={py(0) - 12} fontSize={10} fill={stormy ? "#e0e7ff" : "#334155"}>
                {home.length} at hub · {charging} charging
              </text>
            </g>
          );
        })()}
      </svg>
      {stormy && <div className="absolute! inset-0! pointer-events-none! rounded-md! storm-overlay!" />}
    </div>
  );
}
