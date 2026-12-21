import { GetOrderParser } from "../services/llm_order_parser.service";
import { GetCrashPredictor } from "../services/llm_crash_predictor.service";
import { Utils } from "@bd-framework/bdf-core";
import { Mission } from "../bdp-kovai-data/entity/mission.entity";
import { Drone } from "../bdp-kovai-data/entity/drone.entity";
import { DeliveryOrder } from "../bdp-kovai-data/entity/delivery_order.entity";
import { DeliveryOrderStatus, DroneStatus, DroneType, MissionStatus, ParseStatus, Weather, WatchVerdict } from "../bdp-kovai-data/model/common.model";
import { ClearDataResponse, GenerateOrdersResponse, ImportSimDataResponse, StartMissionRequest, TickDecisions } from "./simulation.model";
import { GenerateOrdersRequest, LlmOrderGenerator } from "../services/llm_order_generator.service";
import { DeliveryOrderRepository } from "../bdp-kovai-data/repository/delivery_order.repository";
import { DroneRepository, DroneStateUpdate } from "../bdp-kovai-data/repository/drone.repository";
import { DroneRuleRepository } from "../bdp-kovai-data/repository/drone_rule.repository";
import { DroneWatchAuditRepository } from "../bdp-kovai-data/repository/drone_watch_audit.repository";
import { MissionRepository } from "../bdp-kovai-data/repository/mission.repository";
import { MissionOrderRepository } from "../bdp-kovai-data/repository/mission_order.repository";
import { OrderAssignmentRepository } from "../bdp-kovai-data/repository/order_assignment.repository";
import { OrderRuleRepository } from "../bdp-kovai-data/repository/order_rule.repository";
import { TripRepository } from "../bdp-kovai-data/repository/trip.repository";
import { SimApiError, SimClient, SimDroneState, SimState, SimStepResult } from "../services/sim_client.service";
import { AgentAssignment, AgentOrder, AgentTrip, WatchAudit } from "./agents/agent.model";
import { IsAtHub, Point } from "./agents/flight_math";
import { MissionEngine, TickPlan } from "./agents/mission_engine";

export class SimulationError extends Error {
  constructor(
    message: string,
    public readonly status_code: number = 400,
  ) {
    super(message);
  }
}

/** A running mission's managers and the simulator state they last saw. Lives in memory, like the simulator's own mission. */
interface PendingWrites {
  /** Order, trip and assignment writes, one group per tick, stored in tick order. */
  groups: (() => Promise<any>)[][];
  /** Drone watch calls of all the ticks, stored in one insert. */
  audits: any[];
  /** The latest state of each drone that changed. */
  drones: Map<string, DroneStateUpdate>;
  /** The mission row as of the latest tick. */
  mission?: any;
  ticks: number;
}

const NewPending = (): PendingWrites => ({ groups: [], audits: [], drones: new Map(), ticks: 0 });
const AUDIT_INSERT_ROWS = 500;

interface MissionRuntime {
  engine: MissionEngine;
  state: SimState;
  /** What the drone table holds, so only drones that changed are written. */
  droneRows: Map<string, DroneStateUpdate>;
  /** The mission row as of the last tick, kept here so a tick reads nothing from the database. */
  mission: Mission;
  /** Resolves when everything queued so far is stored. A tick answers without waiting for it. */
  writes: Promise<void>;
  /** What the ticks since the last database round changed. One round stores all of it, so the store keeps up with a fast clock. */
  pending: PendingWrites;
  draining?: boolean;
  ticks_to_store: number;
  write_error?: string;
  /** How many rejected orders the last tick answer listed, so the list is only sent again when it changes. */
  rejected_sent?: number;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WRITE_CONCURRENCY = 8;

/**
 * Runs missions: the simulator is the world, the managers decide, the database records.
 * Import: the sim's drones, its orders, or both into drone and delivery_order (orders as raw input only, for the order manager to parse).
 * Start: a mission on the database's drones and orders, in the sim and in the mission table, drones and orders reset, and a MissionEngine built from the rule tables.
 * Tick: the engine turns the sim's state into actions (order manager -> trip planner -> drone controllers -> drone watch),
 *       the sim runs them, and what changed is written to drone, delivery_order, mission_order, trip, order_assignment,
 *       drone_watch_audit and mission. The caller sends no actions.
 */
export class SimulationLogic {
  private droneRepository = new DroneRepository();
  private deliveryOrderRepository = new DeliveryOrderRepository();
  private missionRepository = new MissionRepository();
  private missionOrderRepository = new MissionOrderRepository();
  private tripRepository = new TripRepository();
  private orderAssignmentRepository = new OrderAssignmentRepository();
  private droneWatchAuditRepository = new DroneWatchAuditRepository();
  private orderRuleRepository = new OrderRuleRepository();
  private droneRuleRepository = new DroneRuleRepository();

  private static runtimes = new Map<string, MissionRuntime>();
  /** One tick at a time per mission: a second tick while one runs is refused. */
  private static ticksInProgress = new Set<string>();

  constructor(private readonly sim: SimClient) {}

  // ----- import -----

  async ImportSimData(dataset: string = "full", user_id: string = undefined, includeDrones: boolean = true, includeOrders: boolean = true): Promise<ImportSimDataResponse> {
    const response = new ImportSimDataResponse();
    response.dataset = dataset;
    response.drones_created = 0;
    response.drones_skipped = 0;
    response.orders_created = 0;
    response.orders_skipped = 0;

    if (includeDrones) {
      const fleet = await this.Sim(() => this.sim.GetFleet(dataset));
      const existingDrones = await this.droneRepository.GetDronesByNames(fleet.map((d) => d.name));
      const existingDroneNames = new Set(existingDrones.map((d) => d.drone_name));
      const newDrones = fleet.filter((d) => !existingDroneNames.has(d.name));
      await this.droneRepository.BulkCreateDrone(
        newDrones.map((d) => ({
          drone_name: d.name,
          drone_type: this.ToDroneType(d.type),
          capacity_kg: d.capacity,
          speed: d.speed,
          discharge_rate: d.discharge_rate,
        })),
        user_id,
      );
      response.drones_created = newDrones.length;
      response.drones_skipped = fleet.length - newDrones.length;
    }

    if (includeOrders) {
      const orders = await this.Sim(() => this.sim.GetOrders(dataset));
      const existingOrders = await this.deliveryOrderRepository.GetDeliveryOrdersByRefs(orders.map((o) => String(o.id)));
      const existingRefs = new Set(existingOrders.map((o) => o.order_ref));
      const newOrders = orders.filter((o) => !existingRefs.has(String(o.id)));
      // Only the reference and the raw row are stored. Category, mass, destination and request tick are left for the order manager's parser.
      await this.deliveryOrderRepository.BulkCreateDeliveryOrder(
        newOrders.map((o) => ({ order_ref: String(o.id), raw_input: JSON.stringify(o.raw) })),
        user_id,
      );
      response.orders_created = newOrders.length;
      response.orders_skipped = orders.length - newOrders.length;
    }
    return response;
  }

  // ----- clear -----

  /**
   * A clean slate for the next mission: stops any mission still marked Running, then removes every drone and order
   * and the per-mission rows that point at them (mission orders, trips, assignments, drone watch audit).
   * Mission rows stay, with their scores, so the history of runs is kept.
   */
  async ClearData(user_id: string = undefined): Promise<ClearDataResponse> {
    if (SimulationLogic.ticksInProgress.size > 0) {
      throw new SimulationError("A tick is running. Pause the mission and try again.", 409);
    }
    const running = await this.missionRepository.GetMissionsByStatus(MissionStatus.Running);
    for (const mission of running) {
      const runtime = SimulationLogic.runtimes.get(mission.mission_id);
      if (runtime) {
        // Let the ticks already answered finish writing before their rows are removed.
        await runtime.writes;
        SimulationLogic.runtimes.delete(mission.mission_id);
      }
      await this.missionRepository.UpdateMission({ mission_id: mission.mission_id, status: MissionStatus.Stopped, ended_at: new Date() }, user_id);
    }

    const response = new ClearDataResponse();
    response.missions_stopped = running.length;
    response.mission_rows_cleared =
      (await this.droneWatchAuditRepository.DeleteAll()) +
      (await this.orderAssignmentRepository.DeleteAll()) +
      (await this.tripRepository.DeleteAll()) +
      (await this.missionOrderRepository.DeleteAll());
    response.orders_cleared = await this.deliveryOrderRepository.DeleteAll();
    response.drones_cleared = await this.droneRepository.DeleteAll();
    return response;
  }

  // ----- generate orders -----

  /** Has the LLM write orders within the given limits and stores them as raw rows, like imported ones. */
  async GenerateOrders(request: GenerateOrdersRequest, user_id: string = undefined): Promise<GenerateOrdersResponse> {
    const started = Date.now();
    const generated = await LlmOrderGenerator.Generate(request || {});
    // References continue above 9000, clear of the datasets' own numbers.
    const taken = (await this.deliveryOrderRepository.GetAllOrderRefs()).map((ref) => Number(ref)).filter((ref) => Number.isInteger(ref));
    let ref = Math.max(9000, ...taken);
    await this.deliveryOrderRepository.BulkCreateDeliveryOrder(
      generated.orders.map((o) => {
        ref++;
        const row = { order_id: String(ref), description: `[${o.category}] ${o.description}`, mass: String(o.mass), x: String(o.x), y: String(o.y), request_tick: String(o.request_tick) };
        return { order_ref: String(ref), raw_input: JSON.stringify(row) };
      }),
      user_id,
    );
    const response = new GenerateOrdersResponse();
    response.orders_created = generated.orders.length;
    response.generated_by = generated.generated_by;
    response.model = generated.model;
    response.note = generated.note;
    response.input_tokens = generated.input_tokens;
    response.output_tokens = generated.output_tokens;
    response.took_ms = Date.now() - started;
    return response;
  }

  // ----- start -----

  async StartMission(request: StartMissionRequest, user_id: string = undefined): Promise<{ mission: Mission; state: SimState }> {
    const orderRules = await this.orderRuleRepository.GetEnabledOrderRules();
    const droneRules = await this.droneRuleRepository.GetEnabledDroneRules();
    if (orderRules.length === 0 || droneRules.length === 0) {
      throw new SimulationError("No enabled order rules or drone rules. Run 'npm run create-default-rules' first.", 409);
    }

    // The mission flies what is in the database: a dataset's rows when one is named, otherwise every active drone and order.
    let drones: Drone[];
    let deliveryOrders: DeliveryOrder[];
    if (request.dataset) {
      await this.ImportSimData(request.dataset, user_id);
      const fleet = await this.Sim(() => this.sim.GetFleet(request.dataset));
      const rows = await this.Sim(() => this.sim.GetOrders(request.dataset));
      const droneByName = new Map((await this.droneRepository.GetDronesByNames(fleet.map((d) => d.name))).map((d) => [d.drone_name, d] as [string, Drone]));
      const orderByRef = new Map((await this.deliveryOrderRepository.GetDeliveryOrdersByRefs(rows.map((o) => String(o.id)))).map((o) => [o.order_ref, o] as [string, DeliveryOrder]));
      drones = fleet.map((d) => droneByName.get(d.name)).filter((d) => d && d.active !== false);
      deliveryOrders = rows.map((o) => orderByRef.get(String(o.id))).filter((o) => o && o.active !== false);
    } else {
      drones = await this.droneRepository.GetActiveDrones();
      deliveryOrders = await this.deliveryOrderRepository.GetActiveDeliveryOrders();
    }
    if (request.drone_ids) {
      const wanted = new Set(request.drone_ids);
      drones = drones.filter((d) => wanted.has(d.drone_id));
    }
    if (request.order_ids) {
      const wanted = new Set(request.order_ids);
      deliveryOrders = deliveryOrders.filter((o) => wanted.has(o.delivery_order_id));
    }
    drones = drones.slice(0, request.drone_count || drones.length);
    deliveryOrders = deliveryOrders.slice(0, request.order_count || deliveryOrders.length);
    if (drones.length === 0 || deliveryOrders.length === 0) {
      throw new SimulationError("A mission needs at least one drone and one order. Import or add them first.");
    }

    // The simulator is told exactly which drones and orders, with their true numbers, so both sides agree.
    const simOrders = deliveryOrders.map((o) => this.ToSimOrder(o));
    const unreadable = simOrders.map((o, i) => (o ? undefined : deliveryOrders[i].order_ref)).filter((ref) => ref !== undefined);
    if (unreadable.length > 0) {
      throw new SimulationError(`${unreadable.length} order(s) cannot fly: the simulator needs a whole-number reference, a mass above 0, a destination and a request tick. First: ${unreadable.slice(0, 5).join(", ")}`);
    }
    const state = await this.Sim(() =>
      this.sim.CreateMission({
        fleet: drones.map((d) => ({ name: d.drone_name, type: d.drone_type, capacity: d.capacity_kg, speed: d.speed, discharge_rate: d.discharge_rate })),
        orders: simOrders,
        seed: request.seed,
        max_ticks: request.max_ticks,
      }),
    );
    const dataset = request.dataset || "database";

    await this.droneRepository.ResetDronesForMission(drones, user_id);
    await this.deliveryOrderRepository.ResetOrdersForMission(deliveryOrders.map((o) => o.delivery_order_id));

    let mission = await this.missionRepository.CreateMission(
      {
        mission_name: request.mission_name,
        sim_mission_id: state.mission.mission_id,
        dataset: dataset,
        drone_count: drones.length,
        order_count: deliveryOrders.length,
        seed: request.seed ?? 42,
        max_ticks: request.max_ticks ?? 1000,
      },
      user_id,
    );
    mission = await this.missionRepository.UpdateMission({ mission_id: mission.mission_id, status: MissionStatus.Running, started_at: new Date() }, user_id);

    const missionOrders = await this.missionOrderRepository.BulkCreateMissionOrder(
      deliveryOrders.map((o) => ({ mission_id: mission.mission_id, delivery_order_id: o.delivery_order_id })),
      user_id,
    );
    const missionOrderIds = new Map(missionOrders.map((m) => [m.delivery_order_id, m.mission_order_id] as [string, string]));

    const runtime: MissionRuntime = {
      engine: new MissionEngine({
        drones: drones.map((d) => ({ name: d.drone_name, drone_id: d.drone_id, type: d.drone_type, capacity: d.capacity_kg, speed: d.speed, discharge: d.discharge_rate })),
        orders: deliveryOrders.map((o) => ({ ref: Number(o.order_ref), raw_input: o.raw_input, delivery_order_id: o.delivery_order_id, mission_order_id: missionOrderIds.get(o.delivery_order_id) })),
        order_rules: orderRules,
        drone_rules: droneRules,
        parser: GetOrderParser(),
        predictor: GetCrashPredictor(),
      }),
      state: state,
      mission: mission,
      writes: Promise.resolve(),
      pending: NewPending(),
      ticks_to_store: 0,
      droneRows: new Map(drones.map((d) => [d.drone_name, { drone_id: d.drone_id, battery_percent: 100, pos_x: 0, pos_y: 0, status: DroneStatus.Idle, last_tick: 0 }] as [string, DroneStateUpdate])),
    };
    SimulationLogic.runtimes.set(mission.mission_id, runtime);

    const sync = this.BuildSync(mission, runtime, user_id);
    await this.RunLimited(sync.writes);
    runtime.mission = sync.mission;
    return { mission: sync.mission, state: state };
  }

  // ----- tick -----

  async Tick(mission_id: string, user_id: string = undefined): Promise<{ mission: Mission; result: SimStepResult; decisions: TickDecisions }> {
    const runtime = SimulationLogic.runtimes.get(mission_id);
    if (!runtime) {
      // Not in memory: say whether the mission is unknown, finished, or lost to a restart.
      await this.GetRunningMission(mission_id);
      throw new SimulationError("This mission's planning state is gone because the backend restarted. Start a new mission.", 410);
    }
    const mission = runtime.mission;
    if (SimulationLogic.ticksInProgress.has(mission_id)) {
      throw new SimulationError("A tick is already running for this mission", 409);
    }
    SimulationLogic.ticksInProgress.add(mission_id);
    try {
      const plan = await runtime.engine.Plan(runtime.state);
      const result = await this.Sim(() => this.sim.Step(mission.sim_mission_id, plan.actions));
      runtime.engine.Apply(result);
      runtime.state = result.state;

      // What this tick changed is captured now and written behind the answer, in tick order.
      const idle = this.NothingLeftToDo(runtime);
      const sync = this.BuildSync(mission, runtime, user_id);
      const updated = sync.mission;
      runtime.mission = updated;
      this.Enqueue(runtime, mission_id, this.BuildDecisionWrites(mission, runtime, plan, user_id), this.AuditRows(mission, plan.audits), sync, user_id);
      const summary = runtime.engine.Summary();
      // The rejected orders, with the reason. Sent when the list changed, and every 50 ticks for a page that just opened.
      const rejected = [...runtime.engine.orders.values()].filter((o) => o.status === DeliveryOrderStatus.Rejected);
      const sendRejected = rejected.length !== runtime.rejected_sent || result.applied_tick % 50 === 0;
      runtime.rejected_sent = rejected.length;
      if (updated.status !== MissionStatus.Running) {
        // The last tick waits, so a finished mission is fully stored when the caller reads it.
        await runtime.writes;
        SimulationLogic.runtimes.delete(mission_id);
        if (runtime.write_error) {
          throw new SimulationError(`The mission finished but some of it was not stored. ${runtime.write_error}`, 500);
        }
      }

      return {
        mission: updated,
        result: result,
        decisions: {
          weather: plan.weather as any,
          trips_planned: plan.trips_planned,
          actions: plan.actions,
          watch_calls: plan.audits.length,
          watch_interventions: plan.audits.filter((a) => a.verdict !== WatchVerdict.Proceed).map((a) => ({ drone: a.drone, asked: a.request_json.kind, verdict: a.verdict, rule: a.failed_rule_code, reason: a.reason })),
          orders: summary.orders,
          open_trips: summary.open_trips,
          parked_drones: [...runtime.engine.parked],
          nothing_left: idle,
          rejected_orders: sendRejected
            ? rejected.map((o) => ({ ref: o.ref, category: o.category, description: o.structured?.description, mass: o.mass, x: o.dest?.[0], y: o.dest?.[1], reason: o.reject_reason }))
            : undefined,
          ticks_to_store: runtime.ticks_to_store,
          store_error: runtime.write_error,
        },
      };
    } finally {
      SimulationLogic.ticksInProgress.delete(mission_id);
    }
  }

  async GetWeather(mission_id: string) {
    const mission = await this.GetMission(mission_id);
    return await this.Sim(() => this.sim.GetWeather(mission.sim_mission_id));
  }

  async GetState(mission_id: string): Promise<{ mission: Mission; state: SimState }> {
    const mission = await this.GetMission(mission_id);
    return { mission: mission, state: await this.Sim(() => this.sim.GetState(mission.sim_mission_id)) };
  }

  async GetReport(mission_id: string) {
    const mission = await this.GetMission(mission_id);
    return { mission: mission, report: await this.Sim(() => this.sim.GetReport(mission.sim_mission_id)) };
  }

  // ----- storing what the managers decided -----

  /** The writes for what the managers decided this tick. Every value is copied here, because later ticks change the same objects. */
  private BuildDecisionWrites(mission: Mission, runtime: MissionRuntime, plan: TickPlan, user_id: string): (() => Promise<any>)[] {
    const changes = runtime.engine.DrainChanges();
    const droneId = (name: string): string => (name ? runtime.engine.drones.get(name)?.drone_id : undefined);

    const writes: (() => Promise<any>)[] = [];
    for (const order of changes.orders) {
      writes.push(this.StoreOrder(order, droneId(order.drone), user_id));
    }
    for (const trip of changes.trips) {
      writes.push(this.StoreTrip(mission, trip, droneId(trip.drone), user_id));
    }
    for (const assignment of changes.assignments) {
      writes.push(this.StoreAssignment(mission, assignment, runtime.engine.orders.get(assignment.ref), droneId(assignment.drone), user_id));
    }
    return writes;
  }

  private StoreOrder(order: AgentOrder, drone_id: string, user_id: string): () => Promise<any> {
    const orderValues = order.delivery_order_id
      ? {
          delivery_order_id: order.delivery_order_id,
          structured_json: order.structured,
          parse_status: order.parsed ? ParseStatus.Parsed : order.parse_error ? ParseStatus.Failed : ParseStatus.Pending,
          category: order.category,
          mass_kg: order.mass,
          dest_x: order.dest?.[0],
          dest_y: order.dest?.[1],
          request_tick: order.request_tick,
          status: order.status,
          return_reason: order.return_reason,
          reject_reason: order.reject_reason,
        }
      : undefined;
    const missionOrderValues = order.mission_order_id
      ? {
          mission_order_id: order.mission_order_id,
          priority_score: order.priority,
          score_breakdown: { ...order.score_breakdown },
          deliverable: order.deliverable,
          drone_id: drone_id,
          attempt_count: order.attempts,
          released_tick: order.released_tick,
          dispatched_tick: order.dispatched_tick,
          completed_tick: order.completed_tick,
        }
      : undefined;
    return async () => {
      await Promise.all([orderValues ? this.deliveryOrderRepository.UpdateDeliveryOrder(orderValues, user_id) : undefined, missionOrderValues ? this.missionOrderRepository.UpdateMissionOrder(missionOrderValues, user_id) : undefined]);
    };
  }

  private StoreTrip(mission: Mission, trip: AgentTrip, drone_id: string, user_id: string): () => Promise<any> {
    const values = {
      status: trip.status,
      stop_count: trip.orders.length,
      total_mass_kg: trip.total_mass,
      departed_tick: trip.departed_tick,
      closed_tick: trip.closed_tick,
      delivered_count: trip.delivered_count,
      close_reason: trip.close_reason,
    };
    if (!trip.persisted) {
      trip.persisted = true;
      const created = {
        trip_id: trip.trip_id,
        mission_id: mission.mission_id,
        drone_id: drone_id,
        attempt: trip.attempt,
        planned_tick: trip.planned_tick,
        planned_distance: trip.planned_distance,
        planned_battery: trip.planned_battery,
        ...values,
      };
      return () => this.tripRepository.CreateTrip(created, user_id);
    }
    const updated = { trip_id: trip.trip_id, ...values };
    return () => this.tripRepository.UpdateTrip(updated, user_id);
  }

  private StoreAssignment(mission: Mission, assignment: AgentAssignment, order: AgentOrder, drone_id: string, user_id: string): () => Promise<any> {
    const values = { status: assignment.status, closed_tick: assignment.closed_tick, drone_response_reason: assignment.reason };
    if (!assignment.persisted) {
      assignment.persisted = true;
      const created = {
        order_assignment_id: assignment.order_assignment_id,
        mission_id: mission.mission_id,
        delivery_order_id: order.delivery_order_id,
        drone_id: drone_id,
        trip_id: assignment.trip_id,
        stop_sequence: assignment.stop_sequence,
        assigned_tick: assignment.assigned_tick,
        ...values,
      } as any;
      return () => this.orderAssignmentRepository.CreateOrderAssignment(created, user_id);
    }
    const updated = { order_assignment_id: assignment.order_assignment_id, ...values };
    return () => this.orderAssignmentRepository.UpdateOrderAssignment(updated, user_id);
  }

  /** The rows for the tick's drone to drone watch calls. */
  private AuditRows(mission: Mission, audits: WatchAudit[]): any[] {
    return audits
      .filter((a) => !Utils.IsNullOrEmpty(a.drone_id))
      .map((a) => ({
        mission_id: mission.mission_id,
        drone_id: a.drone_id,
        delivery_order_id: a.delivery_order_id,
        order_assignment_id: a.order_assignment_id,
        tick: a.tick,
        stage: a.stage,
        requested_action: a.requested_action,
        request_json: a.request_json,
        crash_probability: a.crash_probability,
        llm_reason: a.llm_reason,
        rule_results: a.rule_results,
        mandatory_passed: a.mandatory_passed,
        verdict: a.verdict,
        verdict_source: a.verdict_source,
        failed_rule_code: a.failed_rule_code,
        reason: a.reason,
      }));
  }

  /** Adds a tick's changes to what is waiting to be stored, and starts storing if nothing is. */
  private Enqueue(runtime: MissionRuntime, mission_id: string, tasks: (() => Promise<any>)[], audits: any[], sync: { changed: DroneStateUpdate[]; values: any }, user_id: string): void {
    const pending = runtime.pending;
    if (tasks.length > 0) {
      pending.groups.push(tasks);
    }
    pending.audits.push(...audits);
    for (const drone of sync.changed) {
      pending.drones.set(drone.drone_id, drone);
    }
    pending.mission = sync.values;
    pending.ticks++;
    runtime.ticks_to_store++;
    if (!runtime.draining) {
      runtime.draining = true;
      runtime.writes = this.Drain(runtime, mission_id, user_id);
    }
  }

  /**
   * Stores what is waiting, one round after another, until nothing is. Each round takes every tick that arrived
   * during the round before it: their decisions in tick order, then one insert of the audits, one update of the
   * drones and one of the mission row. A clock faster than the database gets larger rounds, not a longer queue.
   */
  private async Drain(runtime: MissionRuntime, mission_id: string, user_id: string): Promise<void> {
    try {
      while (runtime.pending.ticks > 0) {
        const batch = runtime.pending;
        runtime.pending = NewPending();
        try {
          for (const group of batch.groups) {
            await this.RunLimited(group);
          }
          const tail: (() => Promise<any>)[] = [];
          for (let i = 0; i < batch.audits.length; i += AUDIT_INSERT_ROWS) {
            const rows = batch.audits.slice(i, i + AUDIT_INSERT_ROWS);
            tail.push(() => this.droneWatchAuditRepository.BulkCreateDroneWatchAudit(rows, user_id));
          }
          if (batch.drones.size > 0) {
            tail.push(() => this.droneRepository.BulkUpdateDroneState([...batch.drones.values()], user_id));
          }
          tail.push(() => this.missionRepository.UpdateMission(batch.mission, user_id));
          await this.RunLimited(tail);
        } catch (error) {
          runtime.write_error = `Up to tick ${batch.mission?.current_tick}: ${(error as Error).message}`;
          console.log(`[SimulationLogic][Drain]-STORE FAILED - Mission: ${mission_id}, ${runtime.write_error}`, error);
        }
        runtime.ticks_to_store -= batch.ticks;
      }
    } finally {
      runtime.draining = false;
    }
  }

  // ----- writing the sim's state back -----

  /** The writes for the drones that changed and the mission's tick, weather and totals, and the mission row as it will be. */
  private BuildSync(mission: Mission, runtime: MissionRuntime, user_id: string): { writes: (() => Promise<any>)[]; mission: Mission; changed: DroneStateUpdate[]; values: any } {
    const state = runtime.state;
    const tick = state.mission.tick;

    const changed: DroneStateUpdate[] = [];
    for (const [name, simDrone] of Object.entries(state.drones)) {
      const row = runtime.droneRows.get(name);
      if (!row) {
        continue;
      }
      const status = this.ToDroneStatus(simDrone);
      const [x, y] = simDrone.pos;
      if (row.battery_percent !== simDrone.bat || row.pos_x !== x || row.pos_y !== y || row.status !== status) {
        row.battery_percent = simDrone.bat;
        row.pos_x = x;
        row.pos_y = y;
        row.status = status;
        row.last_tick = tick;
        changed.push({ ...row });
      }
    }
    const crashes = Object.values(state.drones).filter((d) => d.status === "CRASHED").length;
    // A mission runs to its last tick. With nothing left to do it keeps ticking; the tick's decisions say so (nothing_left).
    const finished = state.mission.finished;
    const values = {
      mission_id: mission.mission_id,
      current_tick: tick,
      weather: state.weather as Weather,
      deliveries: state.stats.deliveries,
      crashes: crashes,
      distance_traveled: state.stats.distance_traveled,
      battery_used: state.stats.battery_used,
      efficiency_score: Math.round((state.stats.distance_traveled / Math.max(1, state.stats.battery_used)) * 100) / 100,
      status: finished ? MissionStatus.Completed : MissionStatus.Running,
      ended_at: finished ? new Date() : undefined,
    };
    return {
      changed: changed,
      values: values,
      writes: [() => this.droneRepository.BulkUpdateDroneState(changed, user_id), () => this.missionRepository.UpdateMission(values, user_id)],
      mission: Object.assign(Object.create(Object.getPrototypeOf(mission)), mission, values, finished ? {} : { ended_at: mission.ended_at }) as Mission,
    };
  }

  /**
   * True once every order has been released and is delivered or rejected, no trip is open,
   * and every drone still flying is back at the hub. The mission ends here instead of ticking on to max_ticks.
   */
  private NothingLeftToDo(runtime: MissionRuntime): boolean {
    const summary = runtime.engine.Summary();
    const open = [DeliveryOrderStatus.Pending, DeliveryOrderStatus.Dispatched, DeliveryOrderStatus.InFlight, DeliveryOrderStatus.Returned, "NotReleased"];
    if (summary.open_trips > 0 || open.some((status) => (summary.orders[status] || 0) > 0)) {
      return false;
    }
    return Object.entries(runtime.state.drones).every(([name, d]) => d.status === "CRASHED" || IsAtHub(d.pos as Point) || runtime.engine.parked.has(name));
  }

  // ----- helpers -----

  private async GetMission(mission_id: string): Promise<Mission> {
    const mission = UUID.test(mission_id || "") ? await this.missionRepository.GetMissionById(mission_id) : undefined;
    if (Utils.IsNull(mission)) {
      throw new SimulationError("Mission not found", 404);
    }
    if (Utils.IsNullOrEmpty(mission.sim_mission_id)) {
      throw new SimulationError("Mission was not started in the simulator");
    }
    return mission;
  }

  private async GetRunningMission(mission_id: string): Promise<Mission> {
    const mission = await this.GetMission(mission_id);
    if (mission.status !== MissionStatus.Running) {
      throw new SimulationError(`Mission is ${mission.status}`, 409);
    }
    return mission;
  }

  /** Runs the writes a few at a time, so a busy tick does not open a connection per row. */
  private async RunLimited(tasks: (() => Promise<any>)[]): Promise<void> {
    let next = 0;
    const worker = async () => {
      while (next < tasks.length) {
        await tasks[next++]();
      }
    };
    await Promise.all(Array.from({ length: Math.min(WRITE_CONCURRENCY, tasks.length) }, worker));
  }

  /** Runs a sim call and turns its failures into SimulationErrors with the sim's status code. */
  private async Sim<RESULT>(call: () => Promise<RESULT>): Promise<RESULT> {
    try {
      return await call();
    } catch (error) {
      if (error instanceof SimApiError) {
        throw new SimulationError(error.message, error.status_code === 404 ? 410 : error.status_code);
      }
      throw error;
    }
  }

  /** An order as the simulator needs it: the true mass, destination and release tick, read from the stored row. */
  private ToSimOrder(order: DeliveryOrder): { id: number; text: string; mass: number; dest: Point; tick: number } {
    const id = Number(order.order_ref);
    let row: any;
    try {
      row = JSON.parse(order.raw_input);
    } catch (error) {
      return undefined;
    }
    const mass = Number(row?.mass);
    const x = Number(row?.x);
    const y = Number(row?.y);
    const tick = row?.request_tick === undefined || row?.request_tick === "" ? 0 : Number(row.request_tick);
    if (!Number.isInteger(id) || !Number.isFinite(mass) || mass <= 0 || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isInteger(tick) || tick < 0) {
      return undefined;
    }
    return { id: id, text: String(row.description ?? row.text ?? ""), mass: mass, dest: [x, y], tick: tick };
  }

  private ToDroneType(type: string): DroneType {
    const match = Object.values(DroneType).find((t) => t.toLowerCase() === type.toLowerCase());
    if (!match) {
      throw new SimulationError(`Unknown drone type '${type}' in the simulator's fleet`);
    }
    return match;
  }

  /** IN_TRANSIT with a load is a delivery flight; empty it can only be heading back, since pickup happens at the hub. */
  private ToDroneStatus(drone: SimDroneState): DroneStatus {
    switch (drone.status) {
      case "CRASHED":
        return DroneStatus.Crashed;
      case "CHARGING":
        return DroneStatus.Charging;
      case "IN_TRANSIT":
        return drone.load > 0 ? DroneStatus.InFlight : DroneStatus.Returning;
      default:
        return DroneStatus.Idle;
    }
  }
}

// bde_kovai_logic_version: 1.0.0
