import type { OrderCategory, SimAction, SimPosition, SimState } from "./types";

/**
 * A stand-in for the multi-agent system (order manager, drone watch, drones): turns a SimState into
 * one action per drone so the dashboard's clock has something to fly. When the agents are live the
 * tick loop can send {} (or their actions) instead; see useTickLoop.
 *
 * Policy: charge below 60% at the hub, dispatch the highest-priority order that fits and leaves a 10%
 * round-trip reserve in the current weather, fly out, deliver, fly home. No new take-offs while stormy.
 */
const CATEGORY_SCORE: Record<OrderCategory, number> = { Medical: 100, Urgent: 80, Express: 60, Fragile: 40, Standard: 20 };
const WEATHER_MULT = { CLEAR: 1, WINDY: 1.5, STORMY: 2 } as const;

export const categoryOf = (text: string): OrderCategory => {
  const m = /^\s*\[(\w+)\]/.exec(text || "");
  return (m && (m[1] as OrderCategory) in CATEGORY_SCORE ? (m[1] as OrderCategory) : "Standard");
};

const dist = (a: SimPosition, b: SimPosition) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Exact, as the engine checks it: PICKUP and CHARGE only work at exactly (0, 0). */
const atHub = (p: SimPosition) => p[0] === 0 && p[1] === 0;

export function autopilot(state: SimState): Record<string, SimAction> {
  const actions: Record<string, SimAction> = {};
  const mult = WEATHER_MULT[state.weather] ?? 1;
  const carrying = new Map(state.in_flight_orders.map((o) => [o.drone, o]));
  const pending = [...state.pending_orders].sort(
    (a, b) => CATEGORY_SCORE[categoryOf(b.text)] - CATEGORY_SCORE[categoryOf(a.text)] || a.id - b.id,
  );
  const taken = new Set<number>();

  for (const [name, d] of Object.entries(state.drones)) {
    if (d.status === "CRASHED") continue;
    const order = carrying.get(name);
    if (order) {
      actions[name] = dist(d.pos, order.destination) < 0.1
        ? { action: "DELIVER" }
        : { action: "MOVE", params: { target: order.destination } };
      continue;
    }
    if (!atHub(d.pos)) {
      actions[name] = { action: "MOVE", params: { target: [0, 0] } };
      continue;
    }
    if (d.status === "CHARGING" || d.bat < 60) {
      if (d.bat < 100) actions[name] = { action: "CHARGE" };
      continue;
    }
    if (state.weather === "STORMY") continue;
    const pick = pending.find(
      (o) => !taken.has(o.id) && o.mass <= d.capacity - d.load && 2 * dist([0, 0], o.destination) * d.discharge * mult + 10 <= d.bat,
    );
    if (pick) {
      taken.add(pick.id);
      actions[name] = { action: "PICKUP", params: { order_id: pick.id } };
    } else if (d.bat < 100) actions[name] = { action: "CHARGE" };
  }
  return actions;
}
