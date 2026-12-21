import { ORDER_CATEGORIES, type DeliveryOrder, type OrderCategory } from "@app/api/types";

export interface OrderView {
  id: string;
  ref: string;
  description: string;
  category: OrderCategory | null;
  mass: number | null;
  x: number | null;
  y: number | null;
  tick: number | null;
  parse_status: string;
  status: string;
}

const numberOrNull = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * An order as the tables show it. Parsed columns are filled by the order manager during a mission;
 * before that, the same facts are read from the stored row so a new order is not a line of dashes.
 */
export function orderView(o: DeliveryOrder): OrderView {
  let row: any = {};
  try {
    row = JSON.parse(o.raw_input) ?? {};
  } catch {
    row = { description: o.raw_input };
  }
  const description = String(row.description ?? row.text ?? o.raw_input ?? "");
  const tag = /^\s*\[([^\]]+)\]/.exec(description)?.[1]?.trim().toLowerCase();
  const tagged = ORDER_CATEGORIES.find((c) => c.toLowerCase() === tag) ?? null;
  return {
    id: o.delivery_order_id,
    ref: o.order_ref,
    description,
    category: o.category ?? tagged,
    mass: o.mass_kg ?? numberOrNull(row.mass),
    x: o.dest_x ?? numberOrNull(row.x),
    y: o.dest_y ?? numberOrNull(row.y),
    tick: o.request_tick ?? numberOrNull(row.request_tick),
    parse_status: o.parse_status,
    status: o.status,
  };
}

/** The next free reference for an order added by hand: above 9000, clear of the datasets' own numbers. */
export function nextOrderRef(orders: DeliveryOrder[]): string {
  const taken = orders.map((o) => Number(o.order_ref)).filter(Number.isInteger);
  return String(Math.max(9000, ...taken) + 1);
}
