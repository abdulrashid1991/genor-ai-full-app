/**
 * A TypeScript port of the organisers' engine (src/simulation/kovai_engine.py) and the sim_api
 * mission loop (sim_api/core.py), so the mock behaves like the real simulation:
 * - move: speed x0.5 in STORMY; discharge x1.5 WINDY, x2 STORMY; battery 0 = CRASHED
 * - charge: +10% per tick at the hub
 * - pickup: at the hub, order PENDING, load fits
 * - deliver: within 0.1 of the destination
 * - weather: forced STORMY in [storm_from, storm_to], otherwise a 10% chance per tick of a random change
 */
import type {
  SimAction,
  SimDroneStatus,
  SimEvent,
  SimPosition,
  SimReport,
  SimState,
  Weather,
} from "@app/api/types";
import type { FleetRow, OrderRow } from "./dataset";

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SimDrone {
  name: string;
  capacity: number;
  load: number;
  battery: number;
  position: SimPosition;
  speed: number;
  discharge: number;
  status: SimDroneStatus;
}

interface SimOrder {
  id: number;
  text: string;
  mass: number;
  destination: SimPosition;
  status: "PENDING" | "PICKED_UP" | "DELIVERED";
  drone?: string;
}

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const dist = (a: SimPosition, b: SimPosition) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const atHub = (p: SimPosition) => p[0] === 0 && p[1] === 0;

export class MockSimMission {
  mission_id: string;
  tick = 0;
  finished = false;
  finish_reason: string | null = null;
  weather: Weather = "CLEAR";
  drones: Record<string, SimDrone> = {};
  orders: SimOrder[] = [];
  allOrders: OrderRow[];
  batteryUsed = 0;
  distance = 0;
  deliveries = 0;
  crashed: string[] = [];
  private rng: () => number;
  seed: number;
  max_ticks: number;
  storm_from: number;
  storm_to: number;

  constructor(
    mission_id: string,
    fleet: FleetRow[],
    orders: OrderRow[],
    seed = 42,
    max_ticks = 1000,
    storm_from = 100,
    storm_to = 150,
  ) {
    this.mission_id = mission_id;
    this.seed = seed;
    this.max_ticks = max_ticks;
    this.storm_from = storm_from;
    this.storm_to = storm_to;
    this.rng = mulberry32(seed);
    for (const f of fleet) {
      this.drones[f.name] = {
        name: f.name,
        capacity: f.capacity,
        load: 0,
        battery: 100,
        position: [0, 0],
        speed: f.speed,
        discharge: f.discharge_rate,
        status: "IDLE",
      };
    }
    this.allOrders = orders;
    this.inject(0);
  }

  private inject(tick: number) {
    for (const o of this.allOrders) {
      if (o.tick === tick) this.orders.push({ id: o.id, text: o.text, mass: o.mass, destination: o.dest, status: "PENDING" });
    }
  }

  private moveTowards(d: SimDrone, target: SimPosition): "ARRIVED" | "IN_TRANSIT" | "CRASHED" {
    if (d.status === "CRASHED" || d.battery <= 0) {
      d.status = "CRASHED";
      return "CRASHED";
    }
    const speed = d.speed * (this.weather === "STORMY" ? 0.5 : 1);
    const discharge = d.discharge * (this.weather === "STORMY" ? 2 : this.weather === "WINDY" ? 1.5 : 1);
    const distance = dist(d.position, target);
    let res: "ARRIVED" | "IN_TRANSIT";
    if (distance <= speed) {
      d.position = [target[0], target[1]];
      d.battery -= distance * discharge;
      res = "ARRIVED";
    } else {
      const [x1, y1] = d.position;
      d.position = [x1 + ((target[0] - x1) / distance) * speed, y1 + ((target[1] - y1) / distance) * speed];
      d.battery -= speed * discharge;
      res = "IN_TRANSIT";
    }
    if (d.battery <= 0) {
      d.battery = 0;
      d.status = "CRASHED";
      return "CRASHED";
    }
    return res;
  }

  step(actions: Record<string, SimAction>): { applied_tick: number; events: SimEvent[]; warnings: string[] } {
    if (this.finished) throw new Error(`Mission has finished (${this.finish_reason})`);
    const warnings: string[] = [];
    const events: SimEvent[] = [];
    const forced: Weather | null = this.tick >= this.storm_from && this.tick <= this.storm_to ? "STORMY" : null;

    for (const [name, act] of Object.entries(actions || {})) {
      const d = this.drones[name];
      if (!d) {
        warnings.push(`${name}: no such drone in this mission, ignored`);
        continue;
      }
      if (d.status === "CRASHED") continue;
      const p = act.params || {};
      if (act.action === "MOVE") {
        if (!p.target) {
          warnings.push(`${name}: MOVE needs params.target as [x, y], ignored`);
          continue;
        }
        const oldPos = d.position;
        const oldBat = d.battery;
        const res = this.moveTowards(d, p.target);
        this.distance += dist(oldPos, d.position);
        this.batteryUsed += oldBat - d.battery;
        if (res === "CRASHED") {
          this.crashed.push(name);
          events.push({ type: "CRASHED", drone: name, position: d.position });
        } else {
          d.status = res === "IN_TRANSIT" ? "IN_TRANSIT" : "IDLE";
          if (res === "ARRIVED") events.push({ type: "ARRIVED", drone: name, position: d.position });
        }
      } else if (act.action === "CHARGE") {
        if (atHub(d.position)) {
          d.battery = Math.min(100, d.battery + 10);
          d.status = d.battery < 100 ? "CHARGING" : "IDLE";
        } else events.push({ type: "CHARGE_REFUSED", drone: name, reason: "not at the hub" });
      } else if (act.action === "PICKUP") {
        const o = this.orders.find((x) => x.id === p.order_id);
        if (o && o.status === "PENDING" && atHub(d.position) && d.load + o.mass <= d.capacity) {
          d.load = round(d.load + o.mass, 3);
          o.status = "PICKED_UP";
          o.drone = name;
          events.push({ type: "PICKED_UP", order_id: o.id, drone: name });
        } else events.push({ type: "PICKUP_REFUSED", drone: name, order_id: p.order_id });
      } else if (act.action === "DELIVER") {
        for (const o of this.orders) {
          if (o.status === "PICKED_UP" && o.drone === name && dist(d.position, o.destination) < 0.1) {
            d.load = round(d.load - o.mass, 3);
            o.status = "DELIVERED";
            this.deliveries += 1;
            events.push({ type: "DELIVERED", order_id: o.id, drone: name });
          }
        }
      }
    }

    if (forced) this.weather = forced;
    else if (this.rng() < 0.1) this.weather = (["CLEAR", "WINDY", "STORMY"] as Weather[])[Math.floor(this.rng() * 3)];

    const applied_tick = this.tick;
    this.tick += 1;
    const allDelivered = this.deliveries === this.allOrders.length && Object.values(this.drones).every((d) => d.load === 0);
    if (allDelivered) {
      this.finished = true;
      this.finish_reason = "all_orders_delivered";
    } else if (this.tick >= this.max_ticks) {
      this.finished = true;
      this.finish_reason = "max_ticks_reached";
    }
    if (!this.finished) this.inject(this.tick);
    return { applied_tick, events, warnings };
  }

  state(): SimState {
    return {
      time: this.tick,
      weather: this.weather,
      drones: Object.fromEntries(
        Object.values(this.drones).map((d) => [
          d.name,
          {
            pos: [d.position[0], d.position[1]] as SimPosition,
            bat: round(d.battery, 1),
            load: d.load,
            capacity: d.capacity,
            status: d.status,
            speed: d.speed,
            discharge: d.discharge,
          },
        ]),
      ),
      pending_orders: this.orders
        .filter((o) => o.status === "PENDING")
        .map((o) => ({ id: o.id, text: o.text, mass: o.mass, destination: o.destination, status: o.status })),
      in_flight_orders: this.orders
        .filter((o) => o.status === "PICKED_UP")
        .map((o) => ({ id: o.id, text: o.text, mass: o.mass, destination: o.destination, drone: o.drone! })),
      stats: { battery_used: round(this.batteryUsed), distance_traveled: round(this.distance), deliveries: this.deliveries },
      mission: this.summary(),
    };
  }

  summary() {
    return {
      mission_id: this.mission_id,
      tick: this.tick,
      max_ticks: this.max_ticks,
      drone_count: Object.keys(this.drones).length,
      order_count: this.allOrders.length,
      released_orders: this.allOrders.filter((o) => o.tick <= this.tick).length,
      finished: this.finished,
      finish_reason: this.finish_reason,
    };
  }

  report(): SimReport {
    return {
      ...this.summary(),
      deliveries: this.deliveries,
      service_level: round(this.deliveries / Math.max(1, this.allOrders.length), 4),
      distance_traveled: round(this.distance),
      battery_used: round(this.batteryUsed),
      efficiency_score: round(this.distance / Math.max(1, this.batteryUsed)),
      crashes: this.crashed.length,
      crashed_drones: [...this.crashed],
    };
  }
}
