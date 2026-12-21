import { DroneType, OrderCategory, OrderRuleKind, RuleFailAction, RuleStage } from "../../model/common.model";
import { CreateDroneRuleRequest } from "../../model/drone_rule.model";
import { CreateOrderRuleRequest } from "../../model/order_rule.model";

/**
 * Default order rules.
 * Category scores carry no drone type. Drone capabilities carry a drone type, its max mass and its max distance.
 * Max distance is the round trip a full battery allows in clear weather: 100% / (2 x discharge rate).
 * Speedster 100 / (2 x 2) = 25, Standard 100 / (2 x 3) = 16.6, Heavy 100 / (2 x 5) = 10.
 * Trip batching rules carry the grouping limits; a row with a drone type overrides the general one for that type.
 */
export const DEFAULT_ORDER_RULES: CreateOrderRuleRequest[] = [
  { rule_code: "CAT_MEDICAL", rule_name: "Medical package", rule_kind: OrderRuleKind.CategoryScore, category: OrderCategory.Medical, score: 100, sort_order: 10 },
  { rule_code: "CAT_URGENT", rule_name: "Urgent package", rule_kind: OrderRuleKind.CategoryScore, category: OrderCategory.Urgent, score: 80, sort_order: 20 },
  { rule_code: "CAT_EXPRESS", rule_name: "Express package", rule_kind: OrderRuleKind.CategoryScore, category: OrderCategory.Express, score: 60, sort_order: 30 },
  { rule_code: "CAT_FRAGILE", rule_name: "Fragile package", rule_kind: OrderRuleKind.CategoryScore, category: OrderCategory.Fragile, score: 40, sort_order: 40 },
  { rule_code: "CAT_STANDARD", rule_name: "Standard package", rule_kind: OrderRuleKind.CategoryScore, category: OrderCategory.Standard, score: 20, sort_order: 50 },
  {
    rule_code: "CAP_SPEEDSTER",
    rule_name: "Speedster capability",
    description: "Speedster carries up to 2 kg to at most 25 units from the hub.",
    rule_kind: OrderRuleKind.DroneCapability,
    drone_type: DroneType.Speedster,
    max_mass_kg: 2,
    max_distance: 25,
    sort_order: 110,
  },
  {
    rule_code: "CAP_STANDARD",
    rule_name: "Standard capability",
    description: "Standard carries up to 5 kg to at most 16.6 units from the hub.",
    rule_kind: OrderRuleKind.DroneCapability,
    drone_type: DroneType.Standard,
    max_mass_kg: 5,
    max_distance: 16.6,
    sort_order: 120,
  },
  {
    rule_code: "CAP_HEAVY",
    rule_name: "Heavy capability",
    description: "Heavy carries up to 10 kg to at most 10 units from the hub.",
    rule_kind: OrderRuleKind.DroneCapability,
    drone_type: DroneType.Heavy,
    max_mass_kg: 10,
    max_distance: 10,
    sort_order: 130,
  },
  {
    rule_code: "TRIP_DEFAULT",
    rule_name: "Trip batching, all drone types",
    description: "A trip has at most 3 stops. Each added order lies within 45 degrees of the first and adds at most 6 units to the route.",
    rule_kind: OrderRuleKind.TripBatching,
    max_stops: 3,
    max_detour: 6,
    max_angle: 45,
    sort_order: 210,
  },
];

/**
 * Default drone watch rules. drone_type is left empty, so each applies to every drone type.
 * To set a different threshold for one type, add a row whose rule_code starts with the same code
 * (e.g. PF_SAFE_RETURN_HEAVY) and set its drone_type.
 * Battery for a leg = distance x discharge rate x weather multiplier (clear 1, windy 1.5, stormy 2).
 *
 * PreFlight rules are checked at a trip's first pickup and again at take-off.
 * InFlight rules are checked on every move away from the hub, towards a stop or back home.
 * A failed mandatory rule decides the verdict. A failed Warn rule is recorded; only the crash-risk rules act on their own.
 *
 * The defaults are the settings that delivered the most on the full dataset with no crash (see the README's results):
 * no extra reserve on top of the landing margin, the advisory crash-risk limit at 1, and one-way trips allowed.
 * Raise the three reserve thresholds, or lower the crash-risk ones, to trade deliveries for margin.
 *
 * A drone that does not move uses no battery. So drone watch can tell a drone to Hold through bad weather:
 * as long as every move leaves enough battery to fly home in clear weather, the drone can always get home
 * by moving only when the weather allows, and can never crash.
 */
export const DEFAULT_DRONE_RULES: CreateDroneRuleRequest[] = [
  {
    rule_code: "PF_READY_AT_HUB",
    rule_name: "Ready at the hub",
    description: "The drone is at the hub and not crashed.",
    stage: RuleStage.PreFlight,
    mandatory: true,
    on_fail: RuleFailAction.Reject,
    sort_order: 10,
  },
  {
    rule_code: "PF_PAYLOAD_FIT",
    rule_name: "Payload fits",
    description: "The total mass of the trip's orders is within the drone's capacity.",
    stage: RuleStage.PreFlight,
    mandatory: true,
    on_fail: RuleFailAction.Reject,
    sort_order: 20,
  },
  {
    rule_code: "PF_CHARGED",
    rule_name: "Charged before take-off",
    description: "Battery is at least threshold percent. Otherwise the drone charges first.",
    stage: RuleStage.PreFlight,
    mandatory: true,
    threshold: 100,
    on_fail: RuleFailAction.Charge,
    sort_order: 30,
  },
  {
    rule_code: "PF_ROUND_TRIP_RESERVE",
    rule_name: "Whole route with reserve",
    description: "Battery covers hub, every stop and back in the current weather, leaving at least threshold percent.",
    stage: RuleStage.PreFlight,
    mandatory: true,
    threshold: 0,
    on_fail: RuleFailAction.Reject,
    sort_order: 40,
  },
  {
    rule_code: "PF_SAFE_RETURN",
    rule_name: "Safe return from every stop",
    description:
      "Arriving at each stop in the current weather, the battery still covers the flight home at a weather multiplier of threshold. 1 = home in clear weather (the drone holds through anything worse), 1.5 = through wind, 2 = through a storm without holding.",
    stage: RuleStage.PreFlight,
    mandatory: true,
    threshold: 1,
    on_fail: RuleFailAction.Reject,
    sort_order: 50,
  },
  {
    rule_code: "PF_NOT_STORMY",
    rule_name: "Not stormy at take-off",
    description: "The weather is not STORMY when the drone takes off.",
    stage: RuleStage.PreFlight,
    mandatory: false,
    on_fail: RuleFailAction.Warn,
    sort_order: 60,
  },
  {
    rule_code: "PF_LLM_CRASH_RISK",
    rule_name: "Crash risk before take-off",
    description: "The crash predictor's probability is below threshold. Otherwise the trip is not started.",
    stage: RuleStage.PreFlight,
    mandatory: false,
    threshold: 1,
    on_fail: RuleFailAction.Warn,
    sort_order: 70,
  },
  {
    rule_code: "IF_SAFE_RETURN",
    rule_name: "Safe return after this move",
    description:
      "After this move the battery still covers the flight home at a weather multiplier of threshold (1 = clear). Otherwise the drone holds position until the weather improves. Checked on every move, including the flight home.",
    stage: RuleStage.InFlight,
    mandatory: true,
    threshold: 1,
    on_fail: RuleFailAction.Hold,
    sort_order: 110,
  },
  {
    rule_code: "IF_POINT_OF_NO_RETURN",
    rule_name: "Point of no return",
    description: "Battery covers reaching the next stop and flying home from it in clear weather, leaving at least threshold percent. Otherwise turn back with the orders still on board.",
    stage: RuleStage.InFlight,
    mandatory: true,
    threshold: 0,
    on_fail: RuleFailAction.Abort,
    sort_order: 120,
  },
  {
    rule_code: "IF_WEATHER_HOLD",
    rule_name: "Wait for weather",
    description: "Battery covers reaching the next stop and flying home from it in the current weather, leaving at least threshold percent. Otherwise hold position until the weather improves.",
    stage: RuleStage.InFlight,
    mandatory: true,
    threshold: 0,
    on_fail: RuleFailAction.Hold,
    sort_order: 125,
  },
  {
    rule_code: "IF_STORM_BEFORE_HALFWAY",
    rule_name: "Storm before halfway",
    description: "The weather is STORMY and the drone is still closer to the hub than to its next stop.",
    stage: RuleStage.InFlight,
    mandatory: false,
    on_fail: RuleFailAction.Warn,
    sort_order: 130,
  },
  {
    rule_code: "IF_LLM_CRASH_RISK",
    rule_name: "Crash risk in flight",
    description: "The crash predictor's probability is below threshold. Otherwise turn back.",
    stage: RuleStage.InFlight,
    mandatory: false,
    threshold: 1,
    on_fail: RuleFailAction.Warn,
    sort_order: 140,
  },  {
    rule_code: "ONE_WAY_TRIPS",
    rule_name: "One-way trips",
    description:
      "Allows orders a drone can reach but not return from. The drone delivers and stays parked at its last stop. Threshold is the most drones that may be parked; empty means no limit. Each move must leave enough battery to finish the way in clear weather, or the drone holds. Disable the rule to fly round trips only.",
    stage: RuleStage.Both,
    mandatory: true,
    on_fail: RuleFailAction.Hold,
    sort_order: 150,
  },
];

// bde_kovai_data_resource_version: 1.0.0
