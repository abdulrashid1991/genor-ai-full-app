import { randomUUID } from "crypto";
import { AssignmentStatus, DeliveryOrderStatus, DroneAction, TripStatus, WatchVerdict } from "../../bdp-kovai-data/model/common.model";
import { SimAction, SimState, SimStepResult } from "../../services/sim_client.service";
import { AgentAssignment, AgentDrone, AgentOrder, AgentTrip, DroneRuleData, ICrashPredictor, IOrderParser, OrderRuleData, PlannedTrip, WatchAudit, WatchDecision } from "./agent.model";
import { DroneController, Proposal } from "./drone_controller";
import { DroneWatch } from "./drone_watch";
import { ForecastRoute, HUB, IsAtHub, Point, Round } from "./flight_math";
import { OrderManager } from "./order_manager";
import { MarginCrashPredictor, RuleOrderParser } from "./tools";
import { FreeDrone, TripPlanner } from "./trip_planner";

export interface EngineOrderInput {
  ref: number;
  raw_input: string;
  delivery_order_id?: string;
  mission_order_id?: string;
}

export interface EngineConfig {
  drones: AgentDrone[];
  orders: EngineOrderInput[];
  order_rules: OrderRuleData[];
  drone_rules: DroneRuleData[];
  parser?: IOrderParser;
  predictor?: ICrashPredictor;
}

export interface TickPlan {
  tick: number;
  weather: string;
  /** The actions drone watch allowed, keyed by drone name, ready for the simulator. */
  actions: Record<string, SimAction>;
  audits: WatchAudit[];
  trips_planned: number;
}

export interface EngineChanges {
  orders: AgentOrder[];
  trips: AgentTrip[];
  assignments: AgentAssignment[];
}

const ACTION_NAMES: Record<string, DroneAction> = { PICKUP: DroneAction.Pickup, MOVE: DroneAction.Move, DELIVER: DroneAction.Deliver, CHARGE: DroneAction.Charge };

/**
 * Runs one mission's decisions, tick by tick, with no database and no HTTP of its own:
 *   order manager -> trip planner -> drone controllers -> drone watch -> the actions for the simulator.
 * Plan() turns the simulator's state into actions. Apply() takes the simulator's answer and updates orders and trips.
 * Whoever calls it stores what changed (DrainChanges) and the drone watch calls (TickPlan.audits).
 */
export class MissionEngine {
  public readonly orders = new Map<number, AgentOrder>();
  public readonly drones = new Map<string, AgentDrone>();
  /** The open trip of each drone, by drone name. */
  public readonly trips = new Map<string, AgentTrip>();

  private readonly watch: DroneWatch;
  private readonly orderManager: OrderManager;
  private readonly tripPlanner: TripPlanner;
  private readonly controllers = new Map<string, DroneController>();
  /** Drones left at the last stop of a one-way trip, by name. They take no further part in the mission. */
  public readonly parked = new Set<string>();

  private touchedOrders = new Set<AgentOrder>();
  private touchedTrips = new Set<AgentTrip>();
  private touchedAssignments = new Set<AgentAssignment>();

  constructor(config: EngineConfig) {
    this.watch = new DroneWatch(config.drone_rules, config.predictor || new MarginCrashPredictor());
    this.orderManager = new OrderManager(config.order_rules, config.parser || new RuleOrderParser(), this.watch, config.drones);
    this.tripPlanner = new TripPlanner(config.order_rules, this.watch);
    for (const drone of config.drones) {
      this.drones.set(drone.name, drone);
      this.controllers.set(drone.name, new DroneController(drone));
    }
    for (const input of config.orders) {
      this.orders.set(input.ref, {
        ref: input.ref,
        delivery_order_id: input.delivery_order_id,
        mission_order_id: input.mission_order_id,
        raw_input: input.raw_input,
        parsed: false,
        priority: 0,
        score_breakdown: {},
        deliverable: false,
        status: DeliveryOrderStatus.Pending,
        on_board: false,
        attempts: 0,
      });
    }
  }

  // ----- before the simulator step -----

  public async Plan(state: SimState): Promise<TickPlan> {
    const tick = state.mission.tick;
    const weather = state.weather;
    this.Settle(state, tick);

    // 1. Order manager: every order seen for the first time is parsed, scored and judged.
    const arrived: AgentOrder[] = [];
    for (const pending of state.pending_orders) {
      const order = this.orders.get(pending.id);
      if (order && order.released_tick === undefined) {
        order.released_tick = tick;
        arrived.push(order);
        this.touchedOrders.add(order);
      }
    }
    // Eight at a time: with the LLM parser each intake is a network call.
    for (let i = 0; i < arrived.length; i += 8) {
      await Promise.all(arrived.slice(i, i + 8).map((order) => this.orderManager.Intake(order)));
    }

    // 2. Trip planner: waiting orders onto free, charged drones.
    const released = new Set(state.pending_orders.map((o) => o.id));
    const candidates = [...this.orders.values()].filter((o) => o.status === DeliveryOrderStatus.Pending && o.deliverable && !o.trip_id && released.has(o.ref));
    const free: FreeDrone[] = [];
    for (const drone of this.drones.values()) {
      const sim = state.drones[drone.name];
      if (sim && sim.status !== "CRASHED" && !this.trips.has(drone.name) && IsAtHub(sim.pos as Point) && sim.load < 1e-9 && sim.bat >= this.watch.Threshold("PF_CHARGED", drone, 0) - 1e-9) {
        free.push({ drone: drone, battery: sim.bat });
      }
    }
    // One-way trips start once every order has arrived, so no drone is given up while a returnable order may still come.
    const limit = this.watch.OneWayLimit();
    const allArrived = ![...this.orders.values()].some((o) => o.released_tick === undefined);
    const oneWayOpen = [...this.trips.values()].filter((t) => t.one_way).length;
    const oneWayBudget = limit === undefined || !allArrived ? 0 : limit - this.parked.size - oneWayOpen;
    const planned = candidates.length > 0 && free.length > 0 ? await this.tripPlanner.Plan(candidates, free, weather, oneWayBudget) : [];
    planned.forEach((p) => this.OpenTrip(p, tick));

    // 3 and 4. Each drone controller proposes one action; drone watch has the final say.
    const actions: Record<string, SimAction> = {};
    const audits: WatchAudit[] = [];
    for (const drone of this.drones.values()) {
      const sim = state.drones[drone.name];
      if (!sim || sim.status === "CRASHED" || this.parked.has(drone.name)) {
        continue;
      }
      const trip = this.trips.get(drone.name);
      const proposal = this.controllers.get(drone.name).Propose(sim, trip, this.orders);
      if (!proposal) {
        continue;
      }
      const decision = await this.watch.Judge({
        kind: proposal.kind,
        drone: drone,
        battery: sim.bat,
        position: sim.pos as Point,
        crashed: false,
        weather: weather,
        action: proposal.action,
        trip_mass: proposal.trip_mass,
        stops: proposal.stops,
        one_way: proposal.one_way,
      });
      const final = this.Enforce(proposal, decision, trip, tick);
      if (final) {
        actions[drone.name] = final;
      }
      const order = proposal.order_ref !== undefined ? this.orders.get(proposal.order_ref) : undefined;
      audits.push({
        ...decision,
        tick: tick,
        drone: drone.name,
        drone_id: drone.drone_id,
        trip_id: trip?.trip_id,
        order_ref: proposal.order_ref,
        delivery_order_id: order?.delivery_order_id,
        order_assignment_id: order && trip ? trip.assignments.get(order.ref)?.order_assignment_id : undefined,
        requested_action: ACTION_NAMES[proposal.action.action],
        request_json: {
          kind: proposal.kind,
          action: proposal.action,
          battery: sim.bat,
          position: sim.pos,
          load: sim.load,
          weather: weather,
          stops: proposal.stops,
          one_way: proposal.one_way || undefined,
          trip_mass: Round(proposal.trip_mass, 2),
          final_action: final,
        },
        final_action: final,
      });
    }
    return { tick: tick, weather: weather, actions: actions, audits: audits, trips_planned: planned.length };
  }

  /** Turns drone watch's verdict into the action that is really sent, and updates the trip to match. */
  private Enforce(proposal: Proposal, decision: WatchDecision, trip: AgentTrip, tick: number): SimAction {
    switch (decision.verdict) {
      case WatchVerdict.Proceed:
        if (proposal.kind === "FirstPickup") {
          trip.status = TripStatus.Loading;
          trip.assignments.forEach((a) => this.SetAssignment(a, AssignmentStatus.Accepted));
          this.touchedTrips.add(trip);
        } else if (proposal.kind === "TakeOff") {
          trip.status = TripStatus.Outbound;
          trip.departed_tick = tick;
          this.touchedTrips.add(trip);
          for (const order of this.OnBoard(trip)) {
            order.status = DeliveryOrderStatus.InFlight;
            order.attempts += 1;
            this.touchedOrders.add(order);
          }
        }
        return proposal.action;

      case WatchVerdict.Charge:
        return { action: "CHARGE", params: {} };

      case WatchVerdict.Abort:
      case WatchVerdict.ReturnToHub:
        if (proposal.kind === "Leg") {
          trip.status = TripStatus.Returning;
          trip.aborted = true;
          trip.close_reason = decision.reason;
          this.touchedTrips.add(trip);
          for (const order of this.OnBoard(trip)) {
            order.status = DeliveryOrderStatus.Returned;
            order.return_reason = decision.reason;
            this.touchedOrders.add(order);
            this.SetAssignment(trip.assignments.get(order.ref), AssignmentStatus.Aborted, tick, decision.reason);
          }
          return { action: "MOVE", params: { target: HUB } };
        }
        return undefined;

      case WatchVerdict.Hold:
        // Stay put this tick and ask again on the next.
        return undefined;

      default:
        // Rejected. Before anything is loaded the trip is dropped and its orders go back to waiting. Once loaded, the drone holds at the hub and asks again next tick.
        if (proposal.kind === "FirstPickup") {
          this.CancelTrip(trip, tick, decision.reason, AssignmentStatus.Vetoed);
        }
        return undefined;
    }
  }

  // ----- after the simulator step -----

  public Apply(result: SimStepResult): void {
    const tick = result.applied_tick;
    for (const event of result.events) {
      const order = event.order_id !== undefined ? this.orders.get(event.order_id) : undefined;
      const trip = event.drone ? this.trips.get(event.drone) : undefined;
      switch (event.type) {
        case "PICKED_UP":
          if (order) {
            order.on_board = true;
            order.drone = event.drone;
            order.dispatched_tick = tick;
            this.touchedOrders.add(order);
          }
          break;

        case "DELIVERED":
          if (order) {
            order.status = DeliveryOrderStatus.Completed;
            order.on_board = false;
            order.completed_tick = tick;
            this.touchedOrders.add(order);
            if (trip) {
              trip.delivered_count += 1;
              this.touchedTrips.add(trip);
              this.SetAssignment(trip.assignments.get(order.ref), AssignmentStatus.Completed, tick);
            }
          }
          break;

        case "PICKUP_REFUSED":
          if (order && trip) {
            this.SetAssignment(trip.assignments.get(order.ref), AssignmentStatus.Rejected, tick, event.reason || "The simulator refused the pickup");
            trip.orders = trip.orders.filter((ref) => ref !== order.ref);
            trip.total_mass -= order.mass;
            this.touchedTrips.add(trip);
            this.Release(order);
            if (trip.orders.length === 0) {
              this.CancelTrip(trip, tick, "Nothing could be loaded", AssignmentStatus.Rejected);
            }
          }
          break;

        case "CRASHED":
          if (trip) {
            const reason = `Lost: ${event.drone} crashed carrying it`;
            for (const ref of trip.orders) {
              const carried = this.orders.get(ref);
              if (carried.status === DeliveryOrderStatus.Completed) {
                continue;
              }
              if (carried.on_board) {
                carried.status = DeliveryOrderStatus.Rejected;
                carried.reject_reason = reason;
                this.touchedOrders.add(carried);
                this.SetAssignment(trip.assignments.get(ref), AssignmentStatus.Aborted, tick, reason);
              } else {
                this.SetAssignment(trip.assignments.get(ref), AssignmentStatus.Aborted, tick, `${event.drone} crashed before loading it`);
                this.Release(carried);
              }
            }
            this.CloseTrip(trip, TripStatus.Aborted, tick, `${event.drone} crashed`);
          }
          break;
      }
    }
    this.Settle(result.state, result.state.mission.tick);
  }

  /** Moves trips on from what the simulator now shows: all delivered -> returning, back at the hub -> closed. */
  private Settle(state: SimState, tick: number): void {
    for (const trip of [...this.trips.values()]) {
      const sim = state.drones[trip.drone];
      if (!sim) {
        continue;
      }
      const remaining = trip.orders.map((ref) => this.orders.get(ref)).filter((o) => o.status !== DeliveryOrderStatus.Completed);
      if (trip.one_way && trip.status === TripStatus.Outbound && remaining.length === 0) {
        // A one-way trip ends at its last stop. The drone stays there for the rest of the mission.
        this.parked.add(trip.drone);
        this.CloseTrip(trip, TripStatus.Completed, tick, `One-way trip: ${trip.drone} is parked at (${Round(sim.pos[0], 1)}, ${Round(sim.pos[1], 1)}) with ${sim.bat}% battery`);
        continue;
      }
      if (trip.status === TripStatus.Outbound && remaining.length === 0) {
        trip.status = TripStatus.Returning;
        this.touchedTrips.add(trip);
      }
      if (trip.status === TripStatus.Returning && IsAtHub(sim.pos as Point)) {
        const carried = remaining.filter((o) => o.on_board);
        this.CloseTrip(trip, trip.aborted ? TripStatus.Aborted : TripStatus.Completed, tick, trip.close_reason);
        if (carried.length > 0) {
          // No reassignment: the orders still on board fly again with the same drone, once drone watch allows it.
          this.OpenRetry(trip, carried, tick);
        }
      }
    }
  }

  // ----- trips -----

  private OpenTrip(planned: PlannedTrip, tick: number): AgentTrip {
    const trip = this.NewTrip(planned.drone.name, planned.orders, 1, TripStatus.Planned, planned.total_mass, planned.distance, planned.battery, tick, AssignmentStatus.Proposed);
    trip.one_way = planned.one_way;
    for (const ref of planned.orders) {
      const order = this.orders.get(ref);
      order.status = DeliveryOrderStatus.Dispatched;
      order.trip_id = trip.trip_id;
      order.drone = planned.drone.name;
      this.touchedOrders.add(order);
    }
    return trip;
  }

  private OpenRetry(previous: AgentTrip, carried: AgentOrder[], tick: number): AgentTrip {
    const drone = this.drones.get(previous.drone);
    const forecast = ForecastRoute(100, HUB, carried.map((o) => o.dest), drone.discharge, "CLEAR", 2);
    const mass = carried.reduce((sum, o) => sum + o.mass, 0);
    const trip = this.NewTrip(previous.drone, carried.map((o) => o.ref), previous.attempt + 1, TripStatus.Ready, mass, forecast.distance, forecast.battery_needed, tick, AssignmentStatus.Accepted);
    for (const order of carried) {
      order.trip_id = trip.trip_id;
      this.touchedOrders.add(order);
    }
    return trip;
  }

  private NewTrip(drone: string, refs: number[], attempt: number, status: TripStatus, mass: number, distance: number, battery: number, tick: number, assignmentStatus: AssignmentStatus): AgentTrip {
    const trip: AgentTrip = {
      trip_id: randomUUID(),
      drone: drone,
      attempt: attempt,
      status: status,
      orders: [...refs],
      assignments: new Map(),
      total_mass: mass,
      planned_distance: Round(distance, 2),
      planned_battery: Round(battery, 2),
      planned_tick: tick,
      delivered_count: 0,
      aborted: false,
    };
    refs.forEach((ref, index) => {
      const assignment: AgentAssignment = { order_assignment_id: randomUUID(), ref: ref, trip_id: trip.trip_id, drone: drone, stop_sequence: index + 1, assigned_tick: tick, status: assignmentStatus };
      trip.assignments.set(ref, assignment);
      this.touchedAssignments.add(assignment);
    });
    this.trips.set(drone, trip);
    this.touchedTrips.add(trip);
    return trip;
  }

  private CancelTrip(trip: AgentTrip, tick: number, reason: string, assignmentStatus: AssignmentStatus): void {
    for (const ref of trip.orders) {
      this.SetAssignment(trip.assignments.get(ref), assignmentStatus, tick, reason);
      this.Release(this.orders.get(ref));
    }
    this.CloseTrip(trip, TripStatus.Cancelled, tick, reason);
  }

  private CloseTrip(trip: AgentTrip, status: TripStatus, tick: number, reason: string): void {
    trip.status = status;
    trip.closed_tick = tick;
    trip.close_reason = reason;
    this.trips.delete(trip.drone);
    this.touchedTrips.add(trip);
  }

  /** Puts an order that was never loaded back in the waiting pool. */
  private Release(order: AgentOrder): void {
    order.status = DeliveryOrderStatus.Pending;
    order.trip_id = undefined;
    order.drone = undefined;
    this.touchedOrders.add(order);
  }

  private OnBoard(trip: AgentTrip): AgentOrder[] {
    return trip.orders.map((ref) => this.orders.get(ref)).filter((o) => o.on_board && o.status !== DeliveryOrderStatus.Completed);
  }

  private SetAssignment(assignment: AgentAssignment, status: AssignmentStatus, closed_tick?: number, reason?: string): void {
    if (!assignment || assignment.closed_tick !== undefined) {
      return;
    }
    assignment.status = status;
    assignment.closed_tick = closed_tick;
    assignment.reason = reason ?? assignment.reason;
    this.touchedAssignments.add(assignment);
  }

  // ----- for the caller -----

  /** Everything changed since the last call, for storing. */
  public DrainChanges(): EngineChanges {
    const changes = { orders: [...this.touchedOrders], trips: [...this.touchedTrips], assignments: [...this.touchedAssignments] };
    this.touchedOrders = new Set();
    this.touchedTrips = new Set();
    this.touchedAssignments = new Set();
    return changes;
  }

  public Summary(): { orders: Record<string, number>; open_trips: number; parked: number } {
    const orders: Record<string, number> = {};
    for (const order of this.orders.values()) {
      const key = order.released_tick === undefined ? "NotReleased" : order.status;
      orders[key] = (orders[key] || 0) + 1;
    }
    return { orders: orders, open_trips: this.trips.size, parked: this.parked.size };
  }
}

// bde_kovai_logic_version: 1.0.0
