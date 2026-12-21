import "reflect-metadata";
import { registerEnumType } from "type-graphql";
import { BaseSessionContext } from "@bd-framework/bdf-server";

export class KovaiSessionContext extends BaseSessionContext {
  actor?: string;
}

export enum DroneType {
  Speedster = "Speedster",
  Standard = "Standard",
  Heavy = "Heavy",
}
registerEnumType(DroneType, { name: "DroneType" });

export enum DroneStatus {
  Idle = "Idle",
  InFlight = "InFlight",
  Returning = "Returning",
  Charging = "Charging",
  Crashed = "Crashed",
}
registerEnumType(DroneStatus, { name: "DroneStatus" });

export enum OrderCategory {
  Medical = "Medical",
  Urgent = "Urgent",
  Express = "Express",
  Fragile = "Fragile",
  Standard = "Standard",
}
registerEnumType(OrderCategory, { name: "OrderCategory" });

export enum ParseStatus {
  Pending = "Pending",
  Parsed = "Parsed",
  Failed = "Failed",
}
registerEnumType(ParseStatus, { name: "ParseStatus" });

export enum DeliveryOrderStatus {
  Pending = "Pending",
  Dispatched = "Dispatched",
  InFlight = "InFlight",
  Returned = "Returned",
  Completed = "Completed",
  Rejected = "Rejected",
}
registerEnumType(DeliveryOrderStatus, { name: "DeliveryOrderStatus" });

export enum MissionStatus {
  Created = "Created",
  Running = "Running",
  Completed = "Completed",
  Stopped = "Stopped",
}
registerEnumType(MissionStatus, { name: "MissionStatus" });

/** Values match the simulator's own weather strings. */
export enum Weather {
  Clear = "CLEAR",
  Windy = "WINDY",
  Stormy = "STORMY",
}
registerEnumType(Weather, { name: "Weather" });

export enum AssignmentStatus {
  Proposed = "Proposed",
  Accepted = "Accepted",
  Rejected = "Rejected",
  Vetoed = "Vetoed",
  Aborted = "Aborted",
  Completed = "Completed",
}
registerEnumType(AssignmentStatus, { name: "AssignmentStatus" });

export enum DroneAction {
  Pickup = "Pickup",
  Move = "Move",
  Deliver = "Deliver",
  Charge = "Charge",
}
registerEnumType(DroneAction, { name: "DroneAction" });

export enum RuleStage {
  PreFlight = "PreFlight",
  InFlight = "InFlight",
  Both = "Both",
}
registerEnumType(RuleStage, { name: "RuleStage" });

export enum WatchVerdict {
  Proceed = "Proceed",
  Reject = "Reject",
  Abort = "Abort",
  ReturnToHub = "ReturnToHub",
  Charge = "Charge",
  Hold = "Hold",
}
registerEnumType(WatchVerdict, { name: "WatchVerdict" });

export enum VerdictSource {
  AllPassed = "AllPassed",
  MandatoryRule = "MandatoryRule",
  AdvisoryRule = "AdvisoryRule",
  LLMScore = "LLMScore",
}
registerEnumType(VerdictSource, { name: "VerdictSource" });

/** What drone watch does when a drone rule fails. Hold: the drone stays where it is this tick (holding costs no battery). Warn only counts toward the advisory decision. */
export enum RuleFailAction {
  Reject = "Reject",
  Abort = "Abort",
  ReturnToHub = "ReturnToHub",
  Charge = "Charge",
  Hold = "Hold",
  Warn = "Warn",
}
registerEnumType(RuleFailAction, { name: "RuleFailAction" });

/**
 * CategoryScore: adds points for a package category, no drone type.
 * DroneCapability: a drone type's max mass and max distance.
 * TripBatching: how orders are grouped into one trip (max stops, max detour, max angle), for one drone type or all.
 */
export enum OrderRuleKind {
  CategoryScore = "CategoryScore",
  DroneCapability = "DroneCapability",
  TripBatching = "TripBatching",
}
registerEnumType(OrderRuleKind, { name: "OrderRuleKind" });

export enum TripStatus {
  Planned = "Planned",
  Loading = "Loading",
  Ready = "Ready",
  Outbound = "Outbound",
  Returning = "Returning",
  Completed = "Completed",
  Aborted = "Aborted",
  Cancelled = "Cancelled",
}
registerEnumType(TripStatus, { name: "TripStatus" });

// bde_kovai_data_resource_version: 1.0.0
