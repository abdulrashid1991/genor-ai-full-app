import { ServiceResponse } from "@bd-framework/bdf-server";
import { Mission } from "../bdp-kovai-data/entity/mission.entity";
import { SimAction, SimEvent, SimReport, SimState, SimWeather } from "../services/sim_client.service";

export class ImportSimDataRequest {
  dataset?: string;
  /** Which part of the dataset to bring in. Both default to true. */
  drones?: boolean;
  orders?: boolean;
}

export class ImportSimDataResponse extends ServiceResponse {
  dataset: string;
  drones_created: number;
  drones_skipped: number;
  orders_created: number;
  orders_skipped: number;
}

/** What a clear removed. Mission rows and their scores are kept. */
export class ClearDataResponse extends ServiceResponse {
  missions_stopped: number;
  drones_cleared: number;
  orders_cleared: number;
  mission_rows_cleared: number;
}

export class GenerateOrdersResponse extends ServiceResponse {
  orders_created: number;
  generated_by: string;
  model?: string;
  note?: string;
  input_tokens: number;
  output_tokens: number;
  took_ms: number;
}

/**
 * The config set before Simulate. A mission flies the drones and orders in the database.
 * dataset: only that dataset's drones and orders (imported first if missing). Without it: every active drone and order.
 * drone_ids / order_ids: only these rows. drone_count / order_count: then the first N.
 */
export class StartMissionRequest {
  dataset?: string;
  drone_ids?: string[];
  order_ids?: string[];
  mission_name?: string;
  drone_count?: number;
  order_count?: number;
  seed?: number;
  max_ticks?: number;
}

export class StartMissionResponse extends ServiceResponse {
  mission: Mission;
  state: SimState;
}

/** What the managers decided in one tick. */
export class TickDecisions {
  weather: SimWeather;
  trips_planned: number;
  /** The actions drone watch allowed and the simulator ran, keyed by drone name. */
  actions: Record<string, SimAction>;
  watch_calls: number;
  /** The calls drone watch did not allow as asked: charge first, hold, reject, turn back. */
  watch_interventions: { drone: string; asked: string; verdict: string; rule: string; reason: string }[];
  /** Orders by status, and the number of trips in progress. */
  orders: Record<string, number>;
  open_trips: number;
  /** Drones left at the last stop of a one-way trip. */
  parked_drones: string[];
  /** True when every order is delivered or rejected and every drone is home, parked or lost. The mission still runs to its last tick. */
  nothing_left: boolean;
  /** Every rejected order with its reason. Present only on ticks where the list changed, and every 50th tick. */
  rejected_orders?: { ref: number; category?: string; description?: string; mass?: number; x?: number; y?: number; reason?: string }[];
  /** Earlier ticks whose database writes are still in progress. The answer does not wait for them. */
  ticks_to_store: number;
  /** Set when a write failed; the mission's last tick fails with it. */
  store_error?: string;
}

export class TickResponse extends ServiceResponse {
  mission: Mission;
  applied_tick: number;
  events: SimEvent[];
  warnings: string[];
  decisions: TickDecisions;
  state: SimState;
}

export class MissionWeatherResponse extends ServiceResponse {
  mission_id: string;
  tick: number;
  weather: SimWeather;
}

export class MissionStateResponse extends ServiceResponse {
  mission: Mission;
  state: SimState;
}

export class MissionReportResponse extends ServiceResponse {
  mission: Mission;
  report: SimReport;
}

// bde_kovai_logic_version: 1.0.0
