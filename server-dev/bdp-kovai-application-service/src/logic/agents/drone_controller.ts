import { DeliveryOrderStatus, TripStatus } from "../../bdp-kovai-data/model/common.model";
import { SimAction, SimDroneState } from "../../services/sim_client.service";
import { AgentDrone, AgentOrder, AgentTrip, RequestKind } from "./agent.model";
import { ARRIVAL_TOLERANCE, Distance, HUB, IsAtHub, Point } from "./flight_math";

export interface Proposal {
  kind: RequestKind;
  action: SimAction;
  /** The order this action is about: the one being picked up, or the next one to deliver. */
  order_ref?: number;
  /** Stops still to visit, in order. */
  stops: Point[];
  trip_mass: number;
  one_way?: boolean;
}

/**
 * Drone controller: one per drone. It delivers the trip it was given and reports.
 * Each tick it proposes exactly one action, from where the drone is and what its trip still needs.
 * It never acts by itself: every proposal goes to drone watch first.
 */
export class DroneController {
  constructor(public readonly drone: AgentDrone) {}

  public Propose(state: SimDroneState, trip: AgentTrip, orders: Map<number, AgentOrder>): Proposal {
    const position = state.pos as Point;
    const atHub = IsAtHub(position);

    if (!trip) {
      if (!atHub) {
        return { kind: "Return", action: { action: "MOVE", params: { target: HUB } }, stops: [], trip_mass: 0 };
      }
      if (state.bat < 100) {
        return { kind: "Charge", action: { action: "CHARGE", params: {} }, stops: [], trip_mass: 0 };
      }
      return undefined;
    }

    const tripOrders = trip.orders.map((ref) => orders.get(ref));
    const remaining = tripOrders.filter((o) => o.status !== DeliveryOrderStatus.Completed);
    const stops = remaining.map((o) => o.dest);

    switch (trip.status) {
      case TripStatus.Planned:
      case TripStatus.Loading: {
        const next = tripOrders.find((o) => !o.on_board);
        if (next) {
          const first = !tripOrders.some((o) => o.on_board);
          return { kind: first ? "FirstPickup" : "Pickup", action: { action: "PICKUP", params: { order_id: next.ref } }, order_ref: next.ref, stops: stops, trip_mass: trip.total_mass, one_way: trip.one_way };
        }
        return this.TakeOff(remaining, stops, trip);
      }

      case TripStatus.Ready:
        return this.TakeOff(remaining, stops, trip);

      case TripStatus.Outbound: {
        if (remaining.length === 0) {
          if (trip.one_way) {
            return undefined;
          }
          return atHub ? undefined : { kind: "Return", action: { action: "MOVE", params: { target: HUB } }, stops: [], trip_mass: 0 };
        }
        const next = remaining[0];
        if (Distance(position, next.dest) < ARRIVAL_TOLERANCE) {
          return { kind: "Deliver", action: { action: "DELIVER", params: {} }, order_ref: next.ref, stops: stops, trip_mass: trip.total_mass, one_way: trip.one_way };
        }
        return { kind: "Leg", action: { action: "MOVE", params: { target: next.dest } }, order_ref: next.ref, stops: stops, trip_mass: trip.total_mass, one_way: trip.one_way };
      }

      case TripStatus.Returning:
        return atHub ? undefined : { kind: "Return", action: { action: "MOVE", params: { target: HUB } }, stops: stops, trip_mass: trip.total_mass };

      default:
        return undefined;
    }
  }

  private TakeOff(remaining: AgentOrder[], stops: Point[], trip: AgentTrip): Proposal {
    return { kind: "TakeOff", action: { action: "MOVE", params: { target: remaining[0].dest } }, order_ref: remaining[0].ref, stops: stops, trip_mass: trip.total_mass, one_way: trip.one_way };
  }
}

// bde_kovai_logic_version: 1.0.0
