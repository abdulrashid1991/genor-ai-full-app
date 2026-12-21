/**
 * The simulator's flight physics, restated so the agents can predict a move before asking for it.
 * Battery for a leg = distance x discharge rate x weather multiplier. A storm also halves the speed.
 */

export type Point = [number, number];

export const HUB: Point = [0, 0];
export const ARRIVAL_TOLERANCE = 0.1;

export function Distance(a: Point, b: Point): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

export function IsAtHub(position: Point): boolean {
  // Exactly at the hub, as the simulator tests it: it refuses PICKUP and CHARGE anywhere else, however close.
  // A drone can stop a rounding error short of the hub; it then counts as away and gets one more move home.
  return position[0] === HUB[0] && position[1] === HUB[1];
}

export function BatteryMultiplier(weather: string): number {
  return weather === "STORMY" ? 2 : weather === "WINDY" ? 1.5 : 1;
}

export function SpeedMultiplier(weather: string): number {
  return weather === "STORMY" ? 0.5 : 1;
}

/** Length of from -> stops in order -> hub. */
export function RouteLength(from: Point, stops: Point[]): number {
  let length = 0;
  let position = from;
  for (const stop of stops) {
    length += Distance(position, stop);
    position = stop;
  }
  return length + Distance(position, HUB);
}

/** Length of from -> stops in order, with no flight home. */
export function OpenRouteLength(from: Point, stops: Point[]): number {
  let length = 0;
  let position = from;
  for (const stop of stops) {
    length += Distance(position, stop);
    position = stop;
  }
  return length;
}

/** Angle in degrees between two destinations as seen from the hub. 0 when either is at the hub. */
export function AngleBetween(a: Point, b: Point): number {
  const la = Distance(a, HUB);
  const lb = Distance(b, HUB);
  if (la === 0 || lb === 0) {
    return 0;
  }
  const cos = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (la * lb)));
  return (Math.acos(cos) * 180) / Math.PI;
}

export interface MoveResult {
  position: Point;
  battery_cost: number;
  arrived: boolean;
}

/** One tick of movement towards the target, exactly as the engine computes it. */
export function PredictMove(position: Point, target: Point, speed: number, discharge: number, weather: string): MoveResult {
  const effectiveSpeed = speed * SpeedMultiplier(weather);
  const effectiveDischarge = discharge * BatteryMultiplier(weather);
  const distance = Distance(position, target);
  if (distance <= effectiveSpeed) {
    return { position: target, battery_cost: distance * effectiveDischarge, arrived: true };
  }
  return {
    position: [position[0] + ((target[0] - position[0]) / distance) * effectiveSpeed, position[1] + ((target[1] - position[1]) / distance) * effectiveSpeed],
    battery_cost: effectiveSpeed * effectiveDischarge,
    arrived: false,
  };
}

export interface RouteForecast {
  distance: number;
  battery_needed: number;
  /** Battery left on arrival back at the hub. */
  final_battery: number;
  /**
   * The smallest (battery on arrival at a stop - battery to fly home from it at the safe multiplier).
   * Zero or more means the drone can get home from every stop even if the weather turns to that multiplier.
   * Along a straight leg this margin is lowest at one of its ends, so checking the stops covers the whole route.
   */
  safe_return_margin: number;
}

/** Flies from -> stops -> hub on paper in one weather, and reports what is left. */
export function ForecastRoute(battery: number, from: Point, stops: Point[], discharge: number, weather: string, safeMultiplier: number): RouteForecast {
  const multiplier = BatteryMultiplier(weather);
  let position = from;
  let left = battery;
  let distance = 0;
  let margin = Number.POSITIVE_INFINITY;
  for (const stop of stops) {
    const leg = Distance(position, stop);
    distance += leg;
    left -= leg * discharge * multiplier;
    margin = Math.min(margin, left - Distance(stop, HUB) * discharge * safeMultiplier);
    position = stop;
  }
  const home = Distance(position, HUB);
  distance += home;
  left -= home * discharge * multiplier;
  return { distance: distance, battery_needed: battery - left, final_battery: left, safe_return_margin: stops.length ? margin : left };
}

export function Round(value: number, digits: number = 2): number {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
}

// bde_kovai_logic_version: 1.0.0
