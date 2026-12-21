import fleetCsv from "./data/fleet.csv?raw";
import ordersCsv from "./data/orders.csv?raw";
import fleetSampleCsv from "./data/fleet_sample.csv?raw";
import ordersSampleCsv from "./data/orders_sample.csv?raw";
import type { OrderCategory, SimPosition } from "@app/api/types";

/** Copies of kovai-delivery-hackathon/data (full) and data/sample, the same rows the sim_api loads. */
export interface FleetRow {
  name: string;
  type: string;
  capacity: number;
  speed: number;
  discharge_rate: number;
}

export interface OrderRow {
  id: number;
  text: string;
  mass: number;
  dest: SimPosition;
  tick: number;
  raw: Record<string, string>;
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim());
  const split = (line: string) => {
    const out: string[] = [];
    let cur = "";
    let quoted = false;
    for (const ch of line) {
      if (ch === '"') quoted = !quoted;
      else if (ch === "," && !quoted) {
        out.push(cur);
        cur = "";
      } else cur += ch;
    }
    out.push(cur);
    return out;
  };
  const header = split(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = split(line);
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""]));
  });
}

const DATASETS: Record<string, { fleet: string; orders: string }> = {
  full: { fleet: fleetCsv, orders: ordersCsv },
  sample: { fleet: fleetSampleCsv, orders: ordersSampleCsv },
};

export const DATASET_NAMES = Object.keys(DATASETS);

export function loadFleet(dataset: string): FleetRow[] {
  const src = DATASETS[dataset];
  if (!src) throw new Error(`Unknown dataset '${dataset}'. Use one of: ${DATASET_NAMES.join(", ")}`);
  return parseCsv(src.fleet).map((r) => ({
    name: r.name,
    type: r.type,
    capacity: Number(r.capacity),
    speed: Number(r.speed),
    discharge_rate: Number(r.discharge_rate),
  }));
}

export function loadOrders(dataset: string): OrderRow[] {
  const src = DATASETS[dataset];
  if (!src) throw new Error(`Unknown dataset '${dataset}'. Use one of: ${DATASET_NAMES.join(", ")}`);
  return parseCsv(src.orders).map((r) => ({
    id: Number(r.order_id),
    text: r.description,
    mass: Number(r.mass),
    dest: [Number(r.x), Number(r.y)] as SimPosition,
    tick: Number(r.request_tick),
    raw: r,
  }));
}

/** "[Medical] Order_1000 for Sector (-19,-3)" -> "Medical". */
export function categoryFromText(text: string): OrderCategory {
  const m = /^\s*\[(\w+)\]/.exec(text || "");
  const c = m?.[1] as OrderCategory | undefined;
  return c && ["Medical", "Urgent", "Express", "Fragile", "Standard"].includes(c) ? c : "Standard";
}
