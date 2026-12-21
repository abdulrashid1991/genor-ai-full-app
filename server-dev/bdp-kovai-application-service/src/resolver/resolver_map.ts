import { BDFResolverFactory } from "@bd-framework/bdf-server";
import { NonEmptyArray } from "type-graphql";
import { DroneResolver } from "./drone.resolver";
import { DeliveryOrderResolver } from "./delivery_order.resolver";
import { MissionResolver } from "./mission.resolver";
import { MissionOrderResolver } from "./mission_order.resolver";
import { OrderAssignmentResolver } from "./order_assignment.resolver";
import { TripResolver } from "./trip.resolver";
import { DroneWatchAuditResolver } from "./drone_watch_audit.resolver";
import { OrderRuleResolver } from "./order_rule.resolver";
import { DroneRuleResolver } from "./drone_rule.resolver";

export class KovaiResolverMap extends BDFResolverFactory {
  public GetAllResolvers(): NonEmptyArray<Function> {
    return [DroneResolver, DeliveryOrderResolver, MissionResolver, MissionOrderResolver, OrderAssignmentResolver, TripResolver, DroneWatchAuditResolver, OrderRuleResolver, DroneRuleResolver];
  }
}
