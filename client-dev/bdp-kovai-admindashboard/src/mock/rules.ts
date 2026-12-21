import type { DroneRule, OrderRule } from "@app/api/types";

type NewOrderRule = Omit<OrderRule, "order_rule_id" | "active" | "enabled">;
type NewDroneRule = Omit<DroneRule, "drone_rule_id" | "active" | "enabled">;

/** Copied from the backend's src/bdp-kovai-data/repository/pg_init/default_rules.data.ts. */
export const DEFAULT_ORDER_RULES: NewOrderRule[] = [
  { rule_code: "CAT_MEDICAL", rule_name: "Medical package", rule_kind: "CategoryScore", category: "Medical", score: 100, sort_order: 10 },
  { rule_code: "CAT_URGENT", rule_name: "Urgent package", rule_kind: "CategoryScore", category: "Urgent", score: 80, sort_order: 20 },
  { rule_code: "CAT_EXPRESS", rule_name: "Express package", rule_kind: "CategoryScore", category: "Express", score: 60, sort_order: 30 },
  { rule_code: "CAT_FRAGILE", rule_name: "Fragile package", rule_kind: "CategoryScore", category: "Fragile", score: 40, sort_order: 40 },
  { rule_code: "CAT_STANDARD", rule_name: "Standard package", rule_kind: "CategoryScore", category: "Standard", score: 20, sort_order: 50 },
  { rule_code: "CAP_SPEEDSTER", rule_name: "Speedster capability", description: "Speedster carries up to 2 kg to at most 25 units from the hub.", rule_kind: "DroneCapability", drone_type: "Speedster", max_mass_kg: 2, max_distance: 25, sort_order: 110 },
  { rule_code: "CAP_STANDARD", rule_name: "Standard capability", description: "Standard carries up to 5 kg to at most 16.6 units from the hub.", rule_kind: "DroneCapability", drone_type: "Standard", max_mass_kg: 5, max_distance: 16.6, sort_order: 120 },
  { rule_code: "CAP_HEAVY", rule_name: "Heavy capability", description: "Heavy carries up to 10 kg to at most 10 units from the hub.", rule_kind: "DroneCapability", drone_type: "Heavy", max_mass_kg: 10, max_distance: 10, sort_order: 130 },
];

export const DEFAULT_DRONE_RULES: NewDroneRule[] = [
  { rule_code: "PF_READY_AT_HUB", rule_name: "Ready at the hub", description: "The drone is at the hub, idle and not crashed.", stage: "PreFlight", mandatory: true, on_fail: "Reject", sort_order: 10 },
  { rule_code: "PF_PAYLOAD_FIT", rule_name: "Payload fits", description: "The order's mass is within the drone's capacity.", stage: "PreFlight", mandatory: true, on_fail: "Reject", sort_order: 20 },
  { rule_code: "PF_ROUND_TRIP_RESERVE", rule_name: "Round trip with reserve", description: "Battery covers hub to destination and back in the current weather, leaving at least threshold percent.", stage: "PreFlight", mandatory: true, threshold: 10, on_fail: "Reject", sort_order: 30 },
  { rule_code: "PF_STORM_ROUND_TRIP", rule_name: "Round trip if a storm hits", description: "Battery would still cover the round trip at the storm multiplier.", stage: "PreFlight", mandatory: false, on_fail: "Warn", sort_order: 40 },
  { rule_code: "PF_SMALLEST_FIT", rule_name: "Smallest drone that fits", description: "No smaller idle drone type could carry this order.", stage: "PreFlight", mandatory: false, on_fail: "Warn", sort_order: 50 },
  { rule_code: "PF_NOT_STORMY", rule_name: "Not stormy at take-off", description: "The weather is not STORMY when the drone takes off.", stage: "PreFlight", mandatory: false, on_fail: "Warn", sort_order: 60 },
  { rule_code: "PF_LLM_CRASH_RISK", rule_name: "LLM crash risk before take-off", description: "The LLM's crash probability is below threshold.", stage: "PreFlight", mandatory: false, threshold: 0.6, on_fail: "Warn", sort_order: 70 },
  { rule_code: "IF_POINT_OF_NO_RETURN", rule_name: "Point of no return", description: "Battery covers finishing the delivery and flying home in the current weather, leaving at least threshold percent. Otherwise abort and return with the order.", stage: "InFlight", mandatory: true, threshold: 10, on_fail: "Abort", sort_order: 110 },
  { rule_code: "IF_CHARGE_AT_HUB", rule_name: "Charge at the hub", description: "A drone at the hub below threshold percent charges before its next order.", stage: "InFlight", mandatory: true, threshold: 100, on_fail: "Charge", sort_order: 120 },
  { rule_code: "IF_STORM_BEFORE_HALFWAY", rule_name: "Storm before halfway", description: "The weather turned STORMY before the drone reached the halfway point.", stage: "InFlight", mandatory: false, on_fail: "Warn", sort_order: 130 },
  { rule_code: "IF_LLM_CRASH_RISK", rule_name: "LLM crash risk in flight", description: "The LLM's crash probability is below threshold.", stage: "InFlight", mandatory: false, threshold: 0.6, on_fail: "Warn", sort_order: 140 },
];
