import moment from "moment";
import type { SimDroneState, DroneStatus } from "@app/api/types";

export const num = (v: number | null | undefined, digits = 1) =>
  v === null || v === undefined || Number.isNaN(v) ? "-" : Number(v).toLocaleString(undefined, { maximumFractionDigits: digits });

export const pct = (v: number | null | undefined, digits = 1) =>
  v === null || v === undefined ? "-" : `${(v * 100).toFixed(digits)}%`;

export const when = (d?: string | null) => (d ? moment(d).format("MMM DD, HH:mm") : "-");

/** The backend's mapping of a sim drone to DroneStatus: IN_TRANSIT with a load is InFlight, empty is Returning. */
export const droneStatus = (d: SimDroneState): DroneStatus =>
  d.status === "CRASHED" ? "Crashed" : d.status === "CHARGING" ? "Charging" : d.status === "IN_TRANSIT" ? (d.load > 0 ? "InFlight" : "Returning") : "Idle";
