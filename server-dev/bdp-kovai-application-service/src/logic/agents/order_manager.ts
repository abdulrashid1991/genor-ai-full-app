import { DeliveryOrderStatus, OrderRuleKind } from "../../bdp-kovai-data/model/common.model";
import { AgentDrone, AgentOrder, IOrderParser, OrderRuleData } from "./agent.model";
import { DroneWatch } from "./drone_watch";
import { Distance, HUB, Round } from "./flight_math";

/**
 * Order manager: deliver as many orders as possible, the important ones first.
 * For each new order it parses the raw input, scores it from the category rules, and decides whether any
 * drone type in the fleet could ever deliver it. An order no drone could deliver is rejected and never attempted.
 */
export class OrderManager {
  private readonly categoryRules: OrderRuleData[];
  private readonly capabilityRules: OrderRuleData[];
  /** One drone of each type in the fleet: what the fleet can do at best. */
  private readonly fleetTypes: AgentDrone[];

  constructor(rules: OrderRuleData[], private readonly parser: IOrderParser, private readonly watch: DroneWatch, fleet: AgentDrone[]) {
    const enabled = rules.filter((r) => r.enabled !== false);
    this.categoryRules = enabled.filter((r) => r.rule_kind === OrderRuleKind.CategoryScore);
    this.capabilityRules = enabled.filter((r) => r.rule_kind === OrderRuleKind.DroneCapability);
    this.fleetTypes = [];
    for (const drone of fleet) {
      if (!this.fleetTypes.some((d) => d.type === drone.type)) {
        this.fleetTypes.push(drone);
      }
    }
  }

  /** Parse, score and judge one order. Changes the order in place. */
  public async Intake(order: AgentOrder): Promise<void> {
    try {
      const parsed = await this.parser.Parse(order.raw_input);
      order.structured = parsed;
      order.category = parsed.category;
      order.mass = parsed.mass_kg;
      order.dest = [parsed.dest_x, parsed.dest_y];
      order.request_tick = parsed.request_tick;
      order.parsed = true;
    } catch (error) {
      order.parsed = false;
      order.parse_error = (error as Error).message;
      order.deliverable = false;
      order.status = DeliveryOrderStatus.Rejected;
      order.reject_reason = `Could not read the order: ${order.parse_error}`;
      return;
    }

    order.score_breakdown = {};
    order.priority = 0;
    for (const rule of this.categoryRules) {
      if (rule.category === order.category) {
        order.score_breakdown[rule.rule_code] = rule.score || 0;
        order.priority += rule.score || 0;
      }
    }

    let reason = await this.WhyUndeliverable(order);
    if (reason && this.watch.OneWayLimit() !== undefined && (await this.OneWayPossible(order))) {
      order.one_way = true;
      reason = undefined;
    }
    order.deliverable = !reason;
    if (reason) {
      order.status = DeliveryOrderStatus.Rejected;
      order.reject_reason = reason;
    }
  }

  /**
   * True when a drone type can carry the order to its destination and park there, though none can fly home after.
   * A capability rule's max distance is the round-trip reach, so the one-way reach is twice that.
   */
  private async OneWayPossible(order: AgentOrder): Promise<boolean> {
    const distance = Distance(order.dest, HUB);
    for (const drone of this.fleetTypes) {
      const capability = this.capabilityRules.find((r) => r.drone_type === drone.type);
      if (!capability || order.mass > Math.min(capability.max_mass_kg ?? drone.capacity, drone.capacity)) {
        continue;
      }
      if (capability.max_distance !== undefined && capability.max_distance !== null && distance > 2 * capability.max_distance) {
        continue;
      }
      if ((await this.watch.CheckTrip(drone, 100, [order.dest], order.mass, "CLEAR", true)).mandatory_passed) {
        return true;
      }
    }
    return false;
  }

  /**
   * Undefined when at least one drone type can deliver the order. It must pass that type's capability rule,
   * and drone watch must allow the trip in the best case: full battery, clear weather, the order alone.
   */
  private async WhyUndeliverable(order: AgentOrder): Promise<string> {
    const distance = Distance(order.dest, HUB);
    const reasons: string[] = [];
    for (const drone of this.fleetTypes) {
      const capability = this.capabilityRules.find((r) => r.drone_type === drone.type);
      if (!capability) {
        reasons.push(`${drone.type}: no capability rule`);
        continue;
      }
      if (order.mass > Math.min(capability.max_mass_kg ?? drone.capacity, drone.capacity)) {
        reasons.push(`${drone.type}: ${order.mass} kg is over its ${Math.min(capability.max_mass_kg ?? drone.capacity, drone.capacity)} kg`);
        continue;
      }
      if (capability.max_distance !== undefined && capability.max_distance !== null && distance > capability.max_distance) {
        reasons.push(`${drone.type}: ${Round(distance, 1)} units is over its ${capability.max_distance}`);
        continue;
      }
      const decision = await this.watch.CheckTrip(drone, 100, [order.dest], order.mass, "CLEAR");
      if (decision.mandatory_passed) {
        return undefined;
      }
      reasons.push(`${drone.type}: drone watch refuses even in clear weather (${decision.failed_rule_code})`);
    }
    return "No drone type can deliver it. " + reasons.join("; ");
  }
}

// bde_kovai_logic_version: 1.0.0
