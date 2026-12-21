/**
 * Types that mirror the KovaiDelivery backend (bdp-kovai-application-service) exactly.
 * Enums: src/bdp-kovai-data/model/common.model.ts
 * Entities: src/bdp-kovai-data/entity/*.entity.ts
 * Simulation shapes: src/services/sim_client.service.ts and src/logic/simulation.model.ts
 */

// ---------- Enums (common.model.ts) ----------
export type DroneType = "Speedster" | "Standard" | "Heavy";
/** Parked is shown by the Live page only: a drone left at the last stop of a one-way trip. The backend stores it as Idle. */
export type DroneStatus = "Idle" | "InFlight" | "Returning" | "Charging" | "Crashed" | "Parked";
export type OrderCategory = "Medical" | "Urgent" | "Express" | "Fragile" | "Standard";
export type ParseStatus = "Pending" | "Parsed" | "Failed";
export type DeliveryOrderStatus = "Pending" | "Dispatched" | "InFlight" | "Returned" | "Completed" | "Rejected";
export type MissionStatus = "Created" | "Running" | "Completed" | "Stopped";
export type Weather = "CLEAR" | "WINDY" | "STORMY";
export type AssignmentStatus = "Proposed" | "Accepted" | "Rejected" | "Vetoed" | "Aborted" | "Completed";
export type DroneAction = "Pickup" | "Move" | "Deliver" | "Charge";
export type RuleStage = "PreFlight" | "InFlight" | "Both";
export type WatchVerdict = "Proceed" | "Reject" | "Abort" | "ReturnToHub" | "Charge" | "Hold";
export type VerdictSource = "AllPassed" | "MandatoryRule" | "AdvisoryRule" | "LLMScore";
export type RuleFailAction = "Reject" | "Abort" | "ReturnToHub" | "Charge" | "Hold" | "Warn";
export type OrderRuleKind = "CategoryScore" | "DroneCapability" | "TripBatching";

export const DRONE_TYPES: DroneType[] = ["Speedster", "Standard", "Heavy"];
export const DRONE_STATUSES: DroneStatus[] = ["Idle", "InFlight", "Returning", "Charging", "Crashed"];
export const ORDER_CATEGORIES: OrderCategory[] = ["Medical", "Urgent", "Express", "Fragile", "Standard"];
export const DELIVERY_ORDER_STATUSES: DeliveryOrderStatus[] = ["Pending", "Dispatched", "InFlight", "Returned", "Completed", "Rejected"];
export const RULE_STAGES: RuleStage[] = ["PreFlight", "InFlight", "Both"];
export const WATCH_VERDICTS: WatchVerdict[] = ["Proceed", "Hold", "Charge", "Reject", "Abort", "ReturnToHub"];
export const VERDICT_SOURCES: VerdictSource[] = ["AllPassed", "MandatoryRule", "AdvisoryRule", "LLMScore"];
export const RULE_FAIL_ACTIONS: RuleFailAction[] = ["Reject", "Abort", "ReturnToHub", "Charge", "Hold", "Warn"];

// ---------- Base ----------
/** BDFBaseEntity columns. Dates arrive as ISO strings over JSON. */
export interface BaseEntity {
  created_at?: string;
  created_by?: string;
  updated_at?: string;
  updated_by?: string;
}

export type ResponseStatus = "Success" | "Failed";

/** ServiceResponse (bdf-server). REST responses are this envelope with the data fields spread in. */
export interface ServiceResponse {
  status: ResponseStatus;
  error: string;
  message?: string;
  version?: string;
  service?: string;
}

export interface PaginationFilter {
  items_per_page?: number;
  page_number?: number;
}

export interface PaginationResponse {
  page_number?: number;
  item_count?: number;
  total_count?: number;
}

export interface ListResponse<T> extends ServiceResponse {
  items: T[];
  pagination?: PaginationResponse;
}

// ---------- Entities ----------
export interface Drone extends BaseEntity {
  drone_id: string;
  drone_name: string;
  drone_type: DroneType;
  capacity_kg: number;
  speed: number;
  discharge_rate: number;
  battery_percent: number;
  status: DroneStatus;
  pos_x: number;
  pos_y: number;
  last_tick?: number | null;
  active: boolean;
  version?: number;
}

export interface DeliveryOrder extends BaseEntity {
  delivery_order_id: string;
  order_ref: string;
  raw_input: string;
  structured_json?: any;
  parse_status: ParseStatus;
  category?: OrderCategory | null;
  mass_kg?: number | null;
  dest_x?: number | null;
  dest_y?: number | null;
  request_tick?: number | null;
  status: DeliveryOrderStatus;
  received_at?: string | null;
  dispatched_at?: string | null;
  in_flight_at?: string | null;
  returned_at?: string | null;
  completed_at?: string | null;
  rejected_at?: string | null;
  return_reason?: string | null;
  reject_reason?: string | null;
  active: boolean;
  version?: number;
}

export interface Mission extends BaseEntity {
  mission_id: string;
  mission_name?: string | null;
  sim_mission_id?: string | null;
  dataset?: string | null;
  status: MissionStatus;
  drone_count: number;
  order_count: number;
  seed: number;
  max_ticks: number;
  current_tick: number;
  weather: Weather;
  deliveries: number;
  crashes: number;
  distance_traveled: number;
  battery_used: number;
  efficiency_score?: number | null;
  started_at?: string | null;
  ended_at?: string | null;
  active: boolean;
  version?: number;
}

export interface DroneWatchAudit extends BaseEntity {
  drone_watch_audit_id: string;
  mission_id: string;
  drone_id: string;
  delivery_order_id?: string | null;
  order_assignment_id?: string | null;
  tick: number;
  stage: RuleStage;
  requested_action: DroneAction;
  request_json?: any;
  crash_probability?: number | null;
  llm_reason?: string | null;
  rule_results?: any;
  mandatory_passed: boolean;
  verdict: WatchVerdict;
  verdict_source: VerdictSource;
  failed_rule_code?: string | null;
  reason?: string | null;
}

export interface OrderRule extends BaseEntity {
  order_rule_id: string;
  rule_code: string;
  rule_name: string;
  description?: string | null;
  rule_kind: OrderRuleKind;
  category?: OrderCategory | null;
  score?: number | null;
  drone_type?: DroneType | null;
  max_mass_kg?: number | null;
  max_distance?: number | null;
  max_stops?: number | null;
  max_detour?: number | null;
  max_angle?: number | null;
  sort_order: number;
  enabled: boolean;
  active: boolean;
  version?: number;
}

export interface DroneRule extends BaseEntity {
  drone_rule_id: string;
  rule_code: string;
  rule_name: string;
  description?: string | null;
  stage: RuleStage;
  mandatory: boolean;
  drone_type?: DroneType | null;
  threshold?: number | null;
  on_fail: RuleFailAction;
  sort_order: number;
  enabled: boolean;
  active: boolean;
  version?: number;
}

// ---------- Update requests (GraphQL inputs) ----------
export interface UpdateOrderRuleRequest {
  order_rule_id: string;
  rule_name?: string;
  description?: string;
  category?: OrderCategory | null;
  score?: number | null;
  drone_type?: DroneType | null;
  max_mass_kg?: number | null;
  max_distance?: number | null;
  max_stops?: number | null;
  max_detour?: number | null;
  max_angle?: number | null;
  sort_order?: number;
  enabled?: boolean;
  active?: boolean;
}

export interface UpdateDroneRuleRequest {
  drone_rule_id: string;
  rule_name?: string;
  description?: string;
  stage?: RuleStage;
  mandatory?: boolean;
  drone_type?: DroneType | null;
  threshold?: number | null;
  on_fail?: RuleFailAction;
  sort_order?: number;
  enabled?: boolean;
  active?: boolean;
}

// ---------- Search filters (GraphQL @Args) ----------
export interface DroneFilter {
  drone_name?: string;
  drone_type?: DroneType;
  status?: DroneStatus;
  pagination?: PaginationFilter;
}
export interface DeliveryOrderFilter {
  order_ref?: string;
  category?: OrderCategory;
  status?: DeliveryOrderStatus;
  request_tick_to?: number;
  pagination?: PaginationFilter;
}
export interface DroneWatchAuditFilter {
  mission_id?: string;
  drone_id?: string;
  stage?: RuleStage;
  verdict?: WatchVerdict;
  tick_from?: number;
  tick_to?: number;
  pagination?: PaginationFilter;
}
export interface MissionFilter {
  mission_name?: string;
  status?: MissionStatus;
  pagination?: PaginationFilter;
}

// ---------- Simulation (sim_client.service.ts) ----------
export type SimPosition = [number, number];
export type SimDroneStatus = "IDLE" | "IN_TRANSIT" | "CHARGING" | "CRASHED";

export interface SimDroneState {
  pos: SimPosition;
  bat: number;
  load: number;
  capacity: number;
  status: SimDroneStatus;
  speed: number;
  discharge: number;
}

export interface SimPendingOrder {
  id: number;
  text: string;
  mass: number;
  destination: SimPosition;
  status: string;
}

export interface SimInFlightOrder {
  id: number;
  text: string;
  mass: number;
  destination: SimPosition;
  drone: string;
}

export interface SimMissionSummary {
  mission_id: string;
  tick: number;
  max_ticks: number;
  drone_count: number;
  order_count: number;
  released_orders: number;
  finished: boolean;
  finish_reason: string | null;
}

export interface SimState {
  time: number;
  weather: Weather;
  drones: Record<string, SimDroneState>;
  pending_orders: SimPendingOrder[];
  in_flight_orders: SimInFlightOrder[];
  stats: { battery_used: number; distance_traveled: number; deliveries: number };
  mission: SimMissionSummary;
}

export type SimActionName = "MOVE" | "PICKUP" | "DELIVER" | "CHARGE";

export interface SimAction {
  action: SimActionName;
  params?: { target?: SimPosition; order_id?: number };
}

/** The simulator's events, plus DRONE_WATCH: a call drone watch did not allow as asked (added by the dashboard from the tick's decisions). */
export type SimEventType = "PICKED_UP" | "DELIVERED" | "ARRIVED" | "CRASHED" | "PICKUP_REFUSED" | "CHARGE_REFUSED" | "DRONE_WATCH";

export interface SimEvent {
  type: SimEventType;
  drone?: string;
  order_id?: number;
  position?: SimPosition;
  reason?: string;
  /** DRONE_WATCH only: the verdict and what the drone asked for. */
  verdict?: string;
  asked?: string;
}

export interface SimReport extends SimMissionSummary {
  deliveries: number;
  service_level: number;
  distance_traveled: number;
  battery_used: number;
  efficiency_score: number;
  crashes: number;
  crashed_drones: string[];
}

// ---------- Simulation REST (simulation.model.ts) ----------
export interface ImportSimDataResponse extends ServiceResponse {
  dataset: string;
  drones_created: number;
  drones_skipped: number;
  orders_created: number;
  orders_skipped: number;
}

/** Which part of a dataset an import brings in. */
export type ImportPart = "all" | "drones" | "orders";

export interface CreateDroneRequest {
  drone_name: string;
  drone_type: DroneType;
  capacity_kg: number;
  speed: number;
  discharge_rate: number;
}

/** An order is stored as received: a reference and the raw row. The order manager parses it during a mission. */
export interface CreateDeliveryOrderRequest {
  order_ref: string;
  raw_input: string;
}

/** What a clear removed. Mission rows and their scores are kept. */
export interface ClearDataResponse extends ServiceResponse {
  missions_stopped: number;
  drones_cleared: number;
  orders_cleared: number;
  mission_rows_cleared: number;
}

/** Limits for the orders the LLM writes. All optional. */
export interface GenerateOrdersRequest {
  count?: number;
  max_mass_kg?: number;
  max_distance?: number;
  last_tick?: number;
  notes?: string;
}

export interface GenerateOrdersResponse extends ServiceResponse {
  orders_created: number;
  /** "llm", "random" (the model could not be used) or "mixed". */
  generated_by: string;
  model?: string;
  note?: string;
  input_tokens: number;
  output_tokens: number;
  took_ms: number;
}

/** A mission flies the database's drones and orders: all of them, or only drone_ids / order_ids. */
export interface StartMissionRequest {
  dataset?: string;
  drone_ids?: string[];
  order_ids?: string[];
  mission_name?: string;
  drone_count?: number;
  order_count?: number;
  seed?: number;
  max_ticks?: number;
}

export interface StartMissionResponse extends ServiceResponse {
  mission: Mission;
  state: SimState;
}

export interface RejectedOrder {
  ref: number;
  category?: string;
  description?: string;
  mass?: number;
  x?: number;
  y?: number;
  reason?: string;
}

/** What the managers decided this tick (simulation.model.ts TickDecisions). The mock has none. */
export interface TickDecisions {
  weather: Weather;
  trips_planned: number;
  actions: Record<string, SimAction>;
  watch_calls: number;
  watch_interventions: { drone: string; asked: string; verdict: string; rule: string; reason: string }[];
  orders: Record<string, number>;
  open_trips: number;
  parked_drones?: string[];
  nothing_left?: boolean;
  /** Sent only when the list changed (and every 50th tick); the mission slice keeps the last one. */
  rejected_orders?: RejectedOrder[];
  ticks_to_store: number;
  store_error?: string;
}

export interface TickResponse extends ServiceResponse {
  decisions?: TickDecisions;
  mission: Mission;
  applied_tick: number;
  events: SimEvent[];
  warnings: string[];
  state: SimState;
}

export interface MissionWeatherResponse extends ServiceResponse {
  mission_id: string;
  tick: number;
  weather: Weather;
}

export interface MissionStateResponse extends ServiceResponse {
  mission: Mission;
  state: SimState;
}

export interface MissionReportResponse extends ServiceResponse {
  mission: Mission;
  report: SimReport;
}

// ---------- The API every page uses ----------
export interface KovaiApi {
  searchDrones(filter?: DroneFilter): Promise<ListResponse<Drone>>;
  searchDeliveryOrders(filter?: DeliveryOrderFilter): Promise<ListResponse<DeliveryOrder>>;
  searchMissions(filter?: MissionFilter): Promise<ListResponse<Mission>>;
  searchDroneWatchAudits(filter?: DroneWatchAuditFilter): Promise<ListResponse<DroneWatchAudit>>;
  searchOrderRules(): Promise<ListResponse<OrderRule>>;
  searchDroneRules(): Promise<ListResponse<DroneRule>>;
  updateOrderRule(update_request: UpdateOrderRuleRequest): Promise<OrderRule>;
  updateDroneRule(update_request: UpdateDroneRuleRequest): Promise<DroneRule>;

  createDrone(create_request: CreateDroneRequest): Promise<Drone>;
  /** Creates the drones whose name is not stored yet; returns the ones created. */
  bulkCreateDrones(drones: CreateDroneRequest[]): Promise<Drone[]>;
  createDeliveryOrder(create_request: CreateDeliveryOrderRequest): Promise<DeliveryOrder>;

  importSimData(dataset: string, part?: ImportPart): Promise<ImportSimDataResponse>;
  /** Stops any running mission and removes every drone, order and per-mission row. */
  clearData(): Promise<ClearDataResponse>;
  /** Has the backend's LLM write orders and store them. */
  generateOrders(request: GenerateOrdersRequest): Promise<GenerateOrdersResponse>;
  startMission(request: StartMissionRequest): Promise<StartMissionResponse>;
  /** One tick. The backend's managers decide every drone's action; the caller sends nothing. */
  tick(mission_id: string): Promise<TickResponse>;
  getWeather(mission_id: string): Promise<MissionWeatherResponse>;
  getState(mission_id: string): Promise<MissionStateResponse>;
  getReport(mission_id: string): Promise<MissionReportResponse>;
}
