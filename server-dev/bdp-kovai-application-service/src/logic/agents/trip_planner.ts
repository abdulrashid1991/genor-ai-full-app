import { OrderCategory, OrderRuleKind, WatchVerdict } from "../../bdp-kovai-data/model/common.model";
import { AgentDrone, AgentOrder, OrderRuleData, PlannedTrip } from "./agent.model";
import { DroneWatch } from "./drone_watch";
import { AngleBetween, BatteryMultiplier, Distance, ForecastRoute, HUB, OpenRouteLength, Point, RouteLength } from "./flight_math";

export interface FreeDrone {
  drone: AgentDrone;
  battery: number;
}

interface Batch {
  orders: AgentOrder[];
  mass: number;
  distance: number;
  battery: number;
}

const DEFAULT_BATCHING = { max_stops: 1, max_detour: 0, max_angle: 0 };
/** A first order of these categories stays the first stop, so sharing a trip never delays it. */
const NEVER_DELAYED = [OrderCategory.Medical, OrderCategory.Urgent];

/**
 * Trip planner: groups orders into trips, the way employees are grouped into cabs.
 * The highest-priority order seeds a trip. Nearby orders join while the trip batching rule allows
 * (stops, angle from the seed, detour) and drone watch would still let the trip take off.
 * Each drone type with a free drone is tried; the one that spends the least battery per order wins.
 */
export class TripPlanner {
  private readonly batchingRules: OrderRuleData[];

  constructor(rules: OrderRuleData[], private readonly watch: DroneWatch) {
    this.batchingRules = rules.filter((r) => r.enabled !== false && r.rule_kind === OrderRuleKind.TripBatching);
  }

  /**
   * Round trips are planned first. One-way trips then take what is left, up to oneWayBudget drones:
   * each sends a drone that will not come back, so they never go ahead of an order a drone can return from.
   */
  public async Plan(candidates: AgentOrder[], free: FreeDrone[], weather: string, oneWayBudget: number = 0): Promise<PlannedTrip[]> {
    const available = [...free];
    const roundTrip = candidates.filter((o) => !o.one_way);
    const trips = await this.PlanKind(roundTrip, available, weather, false, Number.POSITIVE_INFINITY);
    const oneWay = candidates.filter((o) => o.one_way);
    if (oneWayBudget > 0 && oneWay.length > 0 && available.length > 0) {
      // While round-trip orders are still waiting for the weather, the drones are kept for them.
      const waiting = roundTrip.length - trips.reduce((sum, t) => sum + t.orders.length, 0);
      if (waiting === 0 || weather === "CLEAR") {
        trips.push(...(await this.PlanKind(oneWay, available, weather, true, oneWayBudget)));
      }
    }
    return trips;
  }

  /** Plans trips of one kind. Drones it uses are removed from available. */
  private async PlanKind(candidates: AgentOrder[], available: FreeDrone[], weather: string, oneWay: boolean, budget: number): Promise<PlannedTrip[]> {
    const trips: PlannedTrip[] = [];
    const pool = [...candidates].sort((a, b) => b.priority - a.priority || a.request_tick - b.request_tick || a.ref - b.ref);
    const taken = new Set<number>();
    for (const seed of pool) {
      if (available.length === 0 || trips.length >= budget) {
        break;
      }
      if (taken.has(seed.ref)) {
        continue;
      }
      let best: { batch: Batch; pick: FreeDrone; perOrder: number };
      const triedTypes = new Set<string>();
      for (const pick of available) {
        if (triedTypes.has(pick.drone.type)) {
          continue;
        }
        triedTypes.add(pick.drone.type);
        const batch = await this.BuildBatch(seed, pick, pool, taken, weather, oneWay);
        if (!batch) {
          continue;
        }
        const perOrder = batch.battery / batch.orders.length;
        if (!best || perOrder < best.perOrder - 1e-9 || (Math.abs(perOrder - best.perOrder) <= 1e-9 && pick.drone.capacity < best.pick.drone.capacity)) {
          best = { batch: batch, pick: pick, perOrder: perOrder };
        }
      }
      if (!best) {
        continue;
      }
      best.batch.orders.forEach((o) => taken.add(o.ref));
      available.splice(available.indexOf(best.pick), 1);
      trips.push({ drone: best.pick.drone, orders: best.batch.orders.map((o) => o.ref), total_mass: best.batch.mass, distance: best.batch.distance, battery: best.batch.battery, one_way: oneWay });
    }
    return trips;
  }

  private async BuildBatch(seed: AgentOrder, pick: FreeDrone, pool: AgentOrder[], taken: Set<number>, weather: string, oneWay: boolean): Promise<Batch> {
    const drone = pick.drone;
    if (seed.mass > drone.capacity || !(await this.Allowed(pick, [seed], weather, oneWay))) {
      return undefined;
    }
    const rule = this.BatchingFor(drone);
    let orders = [seed];
    let mass = seed.mass;

    const neighbours = pool
      .filter((o) => o.ref !== seed.ref && !taken.has(o.ref) && AngleBetween(seed.dest, o.dest) <= rule.max_angle)
      .sort((a, b) => Distance(a.dest, seed.dest) - Distance(b.dest, seed.dest));
    for (const order of neighbours) {
      if (orders.length >= rule.max_stops) {
        break;
      }
      if (mass + order.mass > drone.capacity + 1e-9) {
        continue;
      }
      const route = this.BestSequence(seed, [...orders, order], oneWay);
      const detour = this.Length(route, oneWay) - this.Length(orders, oneWay);
      if (detour > rule.max_detour + 1e-9 || !(await this.Allowed(pick, route, weather, oneWay))) {
        continue;
      }
      orders = route;
      mass += order.mass;
    }

    if (oneWay) {
      const length = this.Length(orders, true);
      return { orders: orders, mass: mass, distance: length, battery: length * drone.discharge * BatteryMultiplier(weather) };
    }
    const forecast = ForecastRoute(pick.battery, HUB, this.Stops(orders), drone.discharge, weather, 2);
    return { orders: orders, mass: mass, distance: forecast.distance, battery: forecast.battery_needed };
  }

  /** Drone watch's own pre-flight answer for this trip, so nothing is planned that it would refuse. */
  private async Allowed(pick: FreeDrone, orders: AgentOrder[], weather: string, oneWay: boolean): Promise<boolean> {
    const mass = orders.reduce((sum, o) => sum + o.mass, 0);
    const decision = await this.watch.CheckTrip(pick.drone, pick.battery, this.Stops(orders), mass, weather, oneWay);
    return decision.verdict === WatchVerdict.Proceed;
  }

  /** The shortest visiting order. The seed stays first when it must not be delayed. */
  private BestSequence(seed: AgentOrder, orders: AgentOrder[], oneWay: boolean): AgentOrder[] {
    const seedFirst = NEVER_DELAYED.includes(seed.category);
    const movable = seedFirst ? orders.filter((o) => o.ref !== seed.ref) : orders;
    let best: AgentOrder[];
    let bestLength = Number.POSITIVE_INFINITY;
    for (const permutation of this.Permutations(movable)) {
      const route = seedFirst ? [seed, ...permutation] : permutation;
      const length = this.Length(route, oneWay);
      if (length < bestLength - 1e-9) {
        best = route;
        bestLength = length;
      }
    }
    return best;
  }

  private Permutations<T>(items: T[]): T[][] {
    if (items.length <= 1) {
      return [items];
    }
    const result: T[][] = [];
    items.forEach((item, index) => {
      const rest = [...items.slice(0, index), ...items.slice(index + 1)];
      this.Permutations(rest).forEach((p) => result.push([item, ...p]));
    });
    return result;
  }

  private Stops(orders: AgentOrder[]): Point[] {
    return orders.map((o) => o.dest);
  }

  private Length(orders: AgentOrder[], oneWay: boolean): number {
    return oneWay ? OpenRouteLength(HUB, this.Stops(orders)) : RouteLength(HUB, this.Stops(orders));
  }

  /** The batching rule for a drone type: its own row if there is one, else the general row, else one order per trip. */
  private BatchingFor(drone: AgentDrone): { max_stops: number; max_detour: number; max_angle: number } {
    const rule = this.batchingRules.find((r) => r.drone_type === drone.type) || this.batchingRules.find((r) => !r.drone_type);
    if (!rule) {
      return DEFAULT_BATCHING;
    }
    // Trying every visiting order grows fast, so a trip is capped at 6 stops whatever the rule says.
    return { max_stops: Math.min(rule.max_stops ?? 1, 6), max_detour: rule.max_detour ?? 0, max_angle: rule.max_angle ?? 0 };
  }
}

// bde_kovai_logic_version: 1.0.0
