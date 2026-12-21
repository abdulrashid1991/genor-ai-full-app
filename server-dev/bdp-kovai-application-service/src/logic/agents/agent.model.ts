import {
  AssignmentStatus,
  DeliveryOrderStatus,
  DroneAction,
  DroneType,
  OrderCategory,
  OrderRuleKind,
  RuleFailAction,
  RuleStage,
  TripStatus,
  VerdictSource,
  WatchVerdict,
} from "../../bdp-kovai-data/model/common.model";
import { SimAction } from "../../services/sim_client.service";
import { Point } from "./flight_math";

/** The fields of an order_rule row the agents read. Rows from the table and the default data both fit. */
export interface OrderRuleData {
  rule_code: string;
  rule_kind: OrderRuleKind;
  category?: OrderCategory;
  score?: number;
  drone_type?: DroneType;
  max_mass_kg?: number;
  max_distance?: number;
  max_stops?: number;
  max_detour?: number;
  max_angle?: number;
  enabled?: boolean;
  sort_order?: number;
}

/** The fields of a drone_rule row the agents read. */
export interface DroneRuleData {
  rule_code: string;
  rule_name: string;
  stage: RuleStage;
  mandatory: boolean;
  drone_type?: DroneType;
  threshold?: number;
  on_fail: RuleFailAction;
  enabled?: boolean;
  sort_order?: number;
}

export interface AgentDrone {
  name: string;
  drone_id?: string;
  type: DroneType;
  capacity: number;
  speed: number;
  discharge: number;
}

export interface AgentOrder {
  /** The simulator's order id. */
  ref: number;
  delivery_order_id?: string;
  mission_order_id?: string;
  raw_input: string;

  parsed: boolean;
  parse_error?: string;
  structured?: ParsedOrder;
  category?: OrderCategory;
  mass?: number;
  dest?: Point;
  request_tick?: number;

  priority: number;
  score_breakdown: Record<string, number>;
  deliverable: boolean;
  /** No drone can bring itself home from this order, but one can reach it: it is flown one-way and the drone stays there. */
  one_way?: boolean;
  status: DeliveryOrderStatus;
  reject_reason?: string;
  return_reason?: string;
  on_board: boolean;
  drone?: string;
  trip_id?: string;
  attempts: number;
  released_tick?: number;
  dispatched_tick?: number;
  completed_tick?: number;
}

export interface AgentAssignment {
  order_assignment_id: string;
  ref: number;
  trip_id: string;
  drone: string;
  stop_sequence: number;
  assigned_tick: number;
  closed_tick?: number;
  status: AssignmentStatus;
  reason?: string;
  /** Set by whoever stores it, so the next change is an update, not an insert. */
  persisted?: boolean;
}

export interface AgentTrip {
  trip_id: string;
  drone: string;
  attempt: number;
  status: TripStatus;
  /** Order refs in the sequence they are delivered. */
  orders: number[];
  assignments: Map<number, AgentAssignment>;
  total_mass: number;
  planned_distance: number;
  planned_battery: number;
  planned_tick: number;
  departed_tick?: number;
  closed_tick?: number;
  delivered_count: number;
  /** The drone does not come back: it parks at its last stop. */
  one_way?: boolean;
  /** Drone watch cut it short; the orders still on board fly again. */
  aborted: boolean;
  close_reason?: string;
  persisted?: boolean;
}

export interface ParsedOrder {
  category: OrderCategory;
  description: string;
  mass_kg: number;
  dest_x: number;
  dest_y: number;
  request_tick: number;
  /** "rule" or "llm": which parser produced these fields. */
  parsed_by?: string;
  model?: string;
  /** True when the category came from an explicit [Tag] in the order. */
  tagged?: boolean;
  /** Anything the parser wants on record, such as a value the rules corrected. */
  note?: string;
}

/** Turns an order's raw text into structured fields. The LLM parser implements this same interface. */
export interface IOrderParser {
  Parse(raw_input: string): Promise<ParsedOrder>;
}

export interface CrashRiskRequest {
  drone: AgentDrone;
  battery: number;
  position: Point;
  /** Stops still to visit before flying home. */
  stops: Point[];
  weather: string;
  stage: RuleStage;
}

export interface CrashRisk {
  probability: number;
  reason: string;
}

/** Estimates the chance a drone crashes on the rest of its route. The LLM predictor implements this same interface. */
export interface ICrashPredictor {
  Predict(request: CrashRiskRequest): Promise<CrashRisk>;
}

/** What a drone controller is asking drone watch to allow. */
export type RequestKind = "FirstPickup" | "Pickup" | "TakeOff" | "Leg" | "Deliver" | "Return" | "Charge";

export interface WatchRequest {
  kind: RequestKind;
  drone: AgentDrone;
  battery: number;
  position: Point;
  crashed: boolean;
  weather: string;
  action: SimAction;
  /** Total mass of the trip's orders. */
  trip_mass?: number;
  /** Stops still to visit, in order. */
  stops?: Point[];
  /** The trip ends at its last stop, with no flight home. */
  one_way?: boolean;
}

export interface RuleResult {
  rule_code: string;
  rule_name: string;
  mandatory: boolean;
  passed: boolean;
  value?: number;
  threshold?: number;
  on_fail: RuleFailAction;
  detail: string;
}

export interface WatchDecision {
  stage: RuleStage;
  verdict: WatchVerdict;
  verdict_source: VerdictSource;
  mandatory_passed: boolean;
  failed_rule_code?: string;
  reason: string;
  rule_results: RuleResult[];
  crash_probability?: number;
  llm_reason?: string;
}

/** One drone to drone watch call, ready to be stored in drone_watch_audit. */
export interface WatchAudit extends WatchDecision {
  tick: number;
  drone: string;
  drone_id?: string;
  trip_id?: string;
  order_ref?: number;
  delivery_order_id?: string;
  order_assignment_id?: string;
  requested_action: DroneAction;
  request_json: any;
  /** The action sent to the simulator after the verdict. Empty when the drone was told to hold. */
  final_action?: SimAction;
}

export interface PlannedTrip {
  drone: AgentDrone;
  /** Order refs in delivery sequence. */
  orders: number[];
  total_mass: number;
  distance: number;
  battery: number;
  one_way?: boolean;
}

// bde_kovai_logic_version: 1.0.0
