/**
 * In-browser mock of the KovaiDelivery backend. Same method signatures and response shapes as the
 * real GraphQL + REST calls (src/api/real). Behaves like the backend's SimulationLogic:
 * a tick steps the sim, then writes drone, delivery_order and mission rows back.
 * Drone watch audits are synthesised here so the audit page has data; in the real system the
 * drone watch agent writes them through CreateDroneWatchAudit.
 */
import { v4 as uuidv4 } from "uuid";
import { autopilot, categoryOf } from "@app/api/autopilot";
import type { ClearDataResponse, CreateDeliveryOrderRequest, CreateDroneRequest, GenerateOrdersRequest, GenerateOrdersResponse, ImportPart } from "@app/api/types";
import type {
  DeliveryOrder,
  DeliveryOrderFilter,
  Drone,
  DroneFilter,
  DroneRule,
  DroneStatus,
  DroneType,
  DroneWatchAudit,
  DroneWatchAuditFilter,
  ImportSimDataResponse,
  KovaiApi,
  ListResponse,
  Mission,
  MissionFilter,
  MissionReportResponse,
  MissionStateResponse,
  MissionWeatherResponse,
  OrderRule,
  ServiceResponse,
  SimAction,
  SimDroneStatus,
  SimEvent,
  SimState,
  StartMissionRequest,
  StartMissionResponse,
  TickResponse,
  UpdateDroneRuleRequest,
  UpdateOrderRuleRequest,
  Weather,
} from "@app/api/types";
import { categoryFromText, loadFleet, loadOrders } from "./dataset";
import { MockSimMission } from "./sim";
import { DEFAULT_DRONE_RULES, DEFAULT_ORDER_RULES } from "./rules";

const OK: ServiceResponse = { status: "Success", error: "", service: "bdp-kovai-application-service (mock)", version: "1.0.0" };
const now = () => new Date().toISOString();
const wait = <T>(value: T, ms = 60): Promise<T> => new Promise((r) => setTimeout(() => r(structuredClone(value)), ms));
const guard = <A extends any[], R>(fn: (...args: A) => R) => (...args: A): R => {
  ensure();
  return fn(...args);
};
const list = <T>(items: T[]): ListResponse<T> => ({
  ...OK,
  items,
  pagination: { page_number: 1, item_count: items.length, total_count: items.length },
});

// ---------- In-memory tables ----------
const db = {
  drones: [] as Drone[],
  orders: [] as DeliveryOrder[],
  missions: [] as Mission[],
  audits: [] as DroneWatchAudit[],
  orderRules: DEFAULT_ORDER_RULES.map((r) => ({ ...r, order_rule_id: uuidv4(), active: true, enabled: true, version: 1 })) as OrderRule[],
  droneRules: DEFAULT_DRONE_RULES.map((r) => ({ ...r, drone_rule_id: uuidv4(), active: true, enabled: true, version: 1 })) as DroneRule[],
};
const sims = new Map<string, MockSimMission>();

function importDataset(dataset: string, part: ImportPart = "all") {
  const res = { drones_created: 0, drones_skipped: 0, orders_created: 0, orders_skipped: 0 };
  for (const f of part === "orders" ? [] : loadFleet(dataset)) {
    if (db.drones.some((d) => d.drone_name === f.name)) {
      res.drones_skipped++;
      continue;
    }
    db.drones.push({
      drone_id: uuidv4(),
      drone_name: f.name,
      drone_type: f.type as DroneType,
      capacity_kg: f.capacity,
      speed: f.speed,
      discharge_rate: f.discharge_rate,
      battery_percent: 100,
      status: "Idle",
      pos_x: 0,
      pos_y: 0,
      last_tick: null,
      active: true,
      version: 1,
      created_at: now(),
    });
    res.drones_created++;
  }
  for (const o of part === "drones" ? [] : loadOrders(dataset)) {
    if (db.orders.some((x) => x.order_ref === String(o.id))) {
      res.orders_skipped++;
      continue;
    }
    // The real import stores raw input only (parse_status Pending); the mock fills the parsed
    // fields as the order manager's parser would, so the category filters have something to show.
    db.orders.push({
      delivery_order_id: uuidv4(),
      order_ref: String(o.id),
      raw_input: JSON.stringify(o.raw),
      structured_json: { category: categoryFromText(o.text), mass_kg: o.mass, dest: o.dest, request_tick: o.tick },
      parse_status: "Parsed",
      category: categoryFromText(o.text),
      mass_kg: o.mass,
      dest_x: o.dest[0],
      dest_y: o.dest[1],
      request_tick: o.tick,
      status: "Pending",
      received_at: now(),
      active: true,
      version: 1,
      created_at: now(),
    });
    res.orders_created++;
  }
  return res;
}


// ---------- Write-back after a tick (as SimulationLogic does) ----------
const STATUS_MAP = (s: SimDroneStatus, load: number): DroneStatus =>
  s === "CRASHED" ? "Crashed" : s === "CHARGING" ? "Charging" : s === "IN_TRANSIT" ? (load > 0 ? "InFlight" : "Returning") : "Idle";

function writeBack(mission: Mission, sim: MockSimMission, events: SimEvent[]) {
  const state = sim.state();
  for (const [name, d] of Object.entries(state.drones)) {
    const row = db.drones.find((x) => x.drone_name === name);
    if (!row) continue;
    row.battery_percent = d.bat;
    row.pos_x = d.pos[0];
    row.pos_y = d.pos[1];
    row.status = STATUS_MAP(d.status, d.load);
    row.last_tick = state.time;
  }
  for (const e of events) {
    const order = e.order_id != null ? db.orders.find((o) => o.order_ref === String(e.order_id)) : undefined;
    if (e.type === "PICKED_UP" && order) {
      order.status = "InFlight";
      order.in_flight_at = now();
    } else if (e.type === "DELIVERED" && order) {
      order.status = "Completed";
      order.completed_at = now();
    } else if (e.type === "CRASHED") {
      for (const o of state.in_flight_orders.filter((x) => x.drone === e.drone)) {
        const row = db.orders.find((x) => x.order_ref === String(o.id));
        if (row) {
          row.status = "Rejected";
          row.rejected_at = now();
          row.reject_reason = `Drone ${e.drone} crashed`;
        }
      }
    }
  }
  const report = sim.report();
  Object.assign(mission, {
    current_tick: state.time,
    weather: state.weather,
    deliveries: report.deliveries,
    crashes: report.crashes,
    distance_traveled: report.distance_traveled,
    battery_used: report.battery_used,
    efficiency_score: report.efficiency_score,
    status: sim.finished ? "Completed" : "Running",
    ended_at: sim.finished ? now() : null,
    updated_at: now(),
  } as Partial<Mission>);
}

// ---------- Synthesised drone watch decisions ----------
const WEATHER_MULT: Record<Weather, number> = { CLEAR: 1, WINDY: 1.5, STORMY: 2 };

function audit(mission: Mission, sim: MockSimMission, before: SimState, actions: Record<string, SimAction>, events: SimEvent[]) {
  const rules = db.droneRules.filter((r) => r.enabled && r.active);
  const reserve = rules.find((r) => r.rule_code === "PF_ROUND_TRIP_RESERVE")?.threshold ?? 10;
  const pnr = rules.find((r) => r.rule_code === "IF_POINT_OF_NO_RETURN")?.threshold ?? 10;
  const llmMax = rules.find((r) => r.rule_code === "PF_LLM_CRASH_RISK")?.threshold ?? 0.6;
  const mult = WEATHER_MULT[before.weather];
  const droneId = (name: string) => db.drones.find((d) => d.drone_name === name)?.drone_id ?? name;
  const orderId = (id?: number) => (id == null ? null : db.orders.find((o) => o.order_ref === String(id))?.delivery_order_id ?? null);
  const push = (a: Omit<DroneWatchAudit, "drone_watch_audit_id" | "mission_id" | "tick" | "created_at">) =>
    db.audits.push({ ...a, drone_watch_audit_id: uuidv4(), mission_id: mission.mission_id, tick: before.time, created_at: now() });

  for (const [name, act] of Object.entries(actions)) {
    const d = before.drones[name];
    if (!d) continue;
    if (act.action === "PICKUP") {
      const o = before.pending_orders.find((x) => x.id === act.params?.order_id);
      const legs = o ? 2 * Math.hypot(o.destination[0], o.destination[1]) * d.discharge : 0;
      const need = legs * mult;
      const crashP = Math.min(0.95, Math.max(0.02, (need / Math.max(1, d.bat)) * (before.weather === "STORMY" ? 1.4 : 1) * 0.7));
      const refused = events.some((e) => e.type === "PICKUP_REFUSED" && e.drone === name);
      const results = [
        { rule_code: "PF_READY_AT_HUB", passed: true },
        { rule_code: "PF_PAYLOAD_FIT", passed: !!o && o.mass <= d.capacity - d.load },
        { rule_code: "PF_ROUND_TRIP_RESERVE", passed: d.bat - need >= reserve, value: Math.round(d.bat - need) },
        { rule_code: "PF_STORM_ROUND_TRIP", passed: d.bat - legs * 2 >= 0 },
        { rule_code: "PF_NOT_STORMY", passed: before.weather !== "STORMY" },
        { rule_code: "PF_LLM_CRASH_RISK", passed: crashP < llmMax, value: Math.round(crashP * 100) / 100 },
      ];
      const failedMandatory = results.find((r) => !r.passed && rules.find((x) => x.rule_code === r.rule_code)?.mandatory);
      const failedAdvisory = results.filter((r) => !r.passed && !rules.find((x) => x.rule_code === r.rule_code)?.mandatory);
      const reject = refused || !!failedMandatory || failedAdvisory.length >= 2;
      push({
        drone_id: droneId(name),
        delivery_order_id: orderId(act.params?.order_id),
        stage: "PreFlight",
        requested_action: "Pickup",
        request_json: { drone: name, action: act, battery: d.bat, weather: before.weather },
        crash_probability: Math.round(crashP * 100) / 100,
        llm_reason: crashP > 0.4 ? "Long round trip relative to remaining battery." : "Comfortable battery margin for the round trip.",
        rule_results: results,
        mandatory_passed: !failedMandatory,
        verdict: reject ? "Reject" : "Proceed",
        verdict_source: failedMandatory || refused ? "MandatoryRule" : failedAdvisory.length >= 2 ? "AdvisoryRule" : crashP >= llmMax ? "LLMScore" : "AllPassed",
        failed_rule_code: failedMandatory?.rule_code ?? failedAdvisory[0]?.rule_code ?? null,
        reason: refused ? "Simulator refused the pickup" : failedMandatory ? `Failed ${failedMandatory.rule_code}` : null,
      });
    } else if (act.action === "CHARGE" && d.status !== "CHARGING") {
      push({
        drone_id: droneId(name),
        stage: "InFlight",
        requested_action: "Charge",
        crash_probability: null,
        rule_results: [{ rule_code: "IF_CHARGE_AT_HUB", passed: false, value: d.bat }],
        mandatory_passed: false,
        verdict: "Charge",
        verdict_source: "MandatoryRule",
        failed_rule_code: "IF_CHARGE_AT_HUB",
        reason: `Battery ${d.bat}% at the hub`,
      });
    } else if (act.action === "MOVE" && d.load > 0 && (before.weather === "STORMY" ? before.time % 3 === 0 : before.time % 10 === 0)) {
      const o = before.in_flight_orders.find((x) => x.drone === name);
      if (!o) continue;
      const toDest = Math.hypot(o.destination[0] - d.pos[0], o.destination[1] - d.pos[1]);
      const need = (toDest + Math.hypot(o.destination[0], o.destination[1])) * d.discharge * mult;
      const ok = d.bat - need >= pnr;
      const crashP = Math.min(0.97, Math.max(0.01, need / Math.max(1, d.bat)));
      push({
        drone_id: droneId(name),
        delivery_order_id: orderId(o.id),
        stage: "InFlight",
        requested_action: "Move",
        request_json: { drone: name, action: act, battery: d.bat, weather: before.weather },
        crash_probability: Math.round(crashP * 100) / 100,
        llm_reason: before.weather === "STORMY" ? "Storm doubles discharge; margin is shrinking." : "Steady flight.",
        rule_results: [
          { rule_code: "IF_POINT_OF_NO_RETURN", passed: ok, value: Math.round(d.bat - need) },
          { rule_code: "IF_STORM_BEFORE_HALFWAY", passed: before.weather !== "STORMY" },
          { rule_code: "IF_LLM_CRASH_RISK", passed: crashP < llmMax },
        ],
        mandatory_passed: ok,
        verdict: ok ? "Proceed" : "Abort",
        verdict_source: ok ? (crashP >= llmMax ? "LLMScore" : "AllPassed") : "MandatoryRule",
        failed_rule_code: ok ? (before.weather === "STORMY" ? "IF_STORM_BEFORE_HALFWAY" : null) : "IF_POINT_OF_NO_RETURN",
        reason: ok ? null : "Not enough battery to finish and return",
      });
    }
  }
}

// ---------- Missions ----------
function createMission(req: StartMissionRequest): { mission: Mission; sim: MockSimMission } {
  const dataset = req.dataset || "full";
  const fleet = loadFleet(dataset).slice(0, req.drone_count || undefined);
  const orders = loadOrders(dataset).slice(0, req.order_count || undefined);
  const mission: Mission = {
    mission_id: uuidv4(),
    mission_name: req.mission_name || `Mission ${db.missions.length + 1}`,
    sim_mission_id: uuidv4().slice(0, 8),
    dataset,
    status: "Running",
    drone_count: fleet.length,
    order_count: orders.length,
    seed: req.seed ?? 42,
    max_ticks: req.max_ticks ?? 1000,
    current_tick: 0,
    weather: "CLEAR",
    deliveries: 0,
    crashes: 0,
    distance_traveled: 0,
    battery_used: 0,
    efficiency_score: null,
    started_at: now(),
    ended_at: null,
    active: true,
    version: 1,
    created_at: now(),
  };
  const sim = new MockSimMission(mission.sim_mission_id!, fleet, orders, mission.seed, mission.max_ticks);
  db.missions.unshift(mission);
  sims.set(mission.mission_id, sim);
  // Reset the chosen drones and orders, as the backend does.
  for (const f of fleet) {
    const row = db.drones.find((d) => d.drone_name === f.name);
    if (row) Object.assign(row, { battery_percent: 100, status: "Idle", pos_x: 0, pos_y: 0, last_tick: 0 });
  }
  for (const o of orders) {
    const row = db.orders.find((x) => x.order_ref === String(o.id));
    if (row) Object.assign(row, { status: "Pending", completed_at: null, in_flight_at: null, rejected_at: null, reject_reason: null });
  }
  return { mission, sim };
}

function stepMission(mission: Mission, sim: MockSimMission, actions: Record<string, SimAction>) {
  const before = sim.state();
  const result = sim.step(actions);
  audit(mission, sim, before, actions, result.events);
  writeBack(mission, sim, result.events);
  return result;
}

// Past missions for the history page: real runs of the mock sim with the autopilot.
let historySeeded = false;
function seedHistory() {
  if (historySeeded) return;
  historySeeded = true;
  const past: StartMissionRequest[] = [
    { mission_name: "Dry run: 20 drones", dataset: "full", drone_count: 20, order_count: 50, seed: 7, max_ticks: 250 },
    { mission_name: "Storm test", dataset: "full", drone_count: 40, order_count: 100, seed: 42, max_ticks: 300 },
    { mission_name: "Sample dataset", dataset: "sample", seed: 1, max_ticks: 120 },
  ];
  const day = 24 * 3600 * 1000;
  past.forEach((req, i) => {
    const { mission, sim } = createMission(req);
    while (!sim.finished) stepMission(mission, sim, autopilot(sim.state()));
    const started = new Date(Date.now() - (past.length - i) * day);
    mission.started_at = started.toISOString();
    mission.created_at = started.toISOString();
    mission.ended_at = new Date(started.getTime() + 20 * 60 * 1000).toISOString();
    if (i === 1) mission.status = "Stopped";
  });
  // Leave the fleet looking fresh at the hub.
  for (const d of db.drones) Object.assign(d, { battery_percent: 100, status: "Idle", pos_x: 0, pos_y: 0 });
  for (const o of db.orders) Object.assign(o, { status: "Pending" });
}
/** Runs once, on the first mock call: start as if "full" was imported, plus a few past missions. */
let ready = false;
function ensure() {
  if (ready) return;
  ready = true;
  importDataset("full");
  seedHistory();
}

function getMissionSim(mission_id: string) {
  const mission = db.missions.find((m) => m.mission_id === mission_id);
  const sim = sims.get(mission_id);
  if (!mission || !sim) throw new Error(`Mission ${mission_id} not found`);
  return { mission, sim };
}

const match = (v: any, f: any) => f === undefined || f === null || f === "" || v === f;

export const mockApi: KovaiApi = {
  searchDrones: guard((f: DroneFilter = {}) =>
    wait(list(db.drones.filter((d) => d.active && match(d.drone_type, f.drone_type) && match(d.status, f.status) && (!f.drone_name || d.drone_name.includes(f.drone_name)))))),
  searchDeliveryOrders: guard((f: DeliveryOrderFilter = {}) =>
    wait(list(db.orders.filter((o) => o.active && match(o.category, f.category) && match(o.status, f.status) && (!f.order_ref || o.order_ref.includes(f.order_ref)))))),
  searchMissions: guard((f: MissionFilter = {}) => wait(list(db.missions.filter((m) => m.active && match(m.status, f.status))))),
  searchDroneWatchAudits: guard((f: DroneWatchAuditFilter = {}) =>
    wait(
      list(
        db.audits
          .filter(
            (a) =>
              match(a.mission_id, f.mission_id) &&
              match(a.drone_id, f.drone_id) &&
              match(a.stage, f.stage) &&
              match(a.verdict, f.verdict) &&
              (f.tick_from == null || a.tick >= f.tick_from) &&
              (f.tick_to == null || a.tick <= f.tick_to),
          )
          .slice()
          .reverse(),
      ),
    )),
  searchOrderRules: guard(() => wait(list([...db.orderRules].sort((a, b) => a.sort_order - b.sort_order)))),
  searchDroneRules: guard(() => wait(list([...db.droneRules].sort((a, b) => a.sort_order - b.sort_order)))),
  updateOrderRule: guard((u: UpdateOrderRuleRequest) => {
    const row = db.orderRules.find((r) => r.order_rule_id === u.order_rule_id);
    if (!row) return Promise.reject(new Error("Order rule not found"));
    Object.assign(row, u, { version: (row.version ?? 1) + 1, updated_at: now() });
    return wait(row);
  }),
  updateDroneRule: guard((u: UpdateDroneRuleRequest) => {
    const row = db.droneRules.find((r) => r.drone_rule_id === u.drone_rule_id);
    if (!row) return Promise.reject(new Error("Drone rule not found"));
    Object.assign(row, u, { version: (row.version ?? 1) + 1, updated_at: now() });
    return wait(row);
  }),
  createDrone: guard((r: CreateDroneRequest) => {
    if (db.drones.some((d) => d.drone_name === r.drone_name)) return Promise.reject(new Error("Drone name already exists"));
    const row = { ...r, drone_id: uuidv4(), battery_percent: 100, status: "Idle", pos_x: 0, pos_y: 0, last_tick: null, active: true, version: 1, created_at: now() } as Drone;
    db.drones.push(row);
    return wait(row);
  }),
  bulkCreateDrones: guard((rows: CreateDroneRequest[]) => {
    const made = rows
      .filter((r) => !db.drones.some((d) => d.drone_name === r.drone_name))
      .map((r) => ({ ...r, drone_id: uuidv4(), battery_percent: 100, status: "Idle", pos_x: 0, pos_y: 0, last_tick: null, active: true, version: 1, created_at: now() }) as Drone);
    db.drones.push(...made);
    return wait(made);
  }),
  clearData: guard(() => {
    const res = { ...OK, missions_stopped: 0, drones_cleared: db.drones.length, orders_cleared: db.orders.length, mission_rows_cleared: db.audits.length };
    db.drones = [];
    db.orders = [];
    db.audits = [];
    return wait(res as ClearDataResponse);
  }),
  // The mock has no LLM: it makes simple random orders.
  generateOrders: guard((r: GenerateOrdersRequest) => {
    const count = Math.min(200, Math.max(1, r.count ?? 20));
    const start = Math.max(9000, ...db.orders.map((o) => Number(o.order_ref)).filter(Number.isInteger));
    for (let i = 1; i <= count; i++) {
      const reach = r.max_distance ?? 20;
      const row = { order_id: String(start + i), description: "[Standard] Mock parcel", mass: (0.5 + Math.random() * ((r.max_mass_kg ?? 10) - 0.5)).toFixed(1), x: String(Math.round((Math.random() - 0.5) * reach) || 1), y: String(Math.round((Math.random() - 0.5) * reach)), request_tick: String(Math.floor(Math.random() * ((r.last_tick ?? 50) + 1))) };
      db.orders.push({ order_ref: row.order_id, raw_input: JSON.stringify(row), delivery_order_id: uuidv4(), parse_status: "Pending", status: "Pending", received_at: now(), active: true, version: 1, created_at: now() } as DeliveryOrder);
    }
    return wait({ ...OK, orders_created: count, generated_by: "random", note: "Mock mode has no LLM", input_tokens: 0, output_tokens: 0, took_ms: 0 } as GenerateOrdersResponse);
  }),
  createDeliveryOrder: guard((r: CreateDeliveryOrderRequest) => {
    if (db.orders.some((o) => o.order_ref === r.order_ref)) return Promise.reject(new Error("Order reference already exists"));
    const row = { ...r, delivery_order_id: uuidv4(), parse_status: "Pending", status: "Pending", received_at: now(), active: true, version: 1, created_at: now() } as DeliveryOrder;
    db.orders.push(row);
    return wait(row);
  }),
  // The mock still flies a dataset: drones and orders added here are listed but not flown.
  importSimData: guard((dataset: string, part: ImportPart = "all"): Promise<ImportSimDataResponse> => {
    const res = importDataset(dataset || "full", part);
    return wait({ ...OK, dataset, ...res, message: `Imported ${res.drones_created} drones and ${res.orders_created} orders` }, 300);
  }),
  startMission: guard((req: StartMissionRequest): Promise<StartMissionResponse> => {
    try {
      const { mission, sim } = createMission(req);
      return wait({ ...OK, message: "Mission started", mission, state: sim.state() }, 200);
    } catch (e) {
      return Promise.reject(e);
    }
  }),
  // The mock has no managers: its stand-in autopilot picks the actions here, as the backend's managers do there.
  tick: guard((mission_id: string): Promise<TickResponse> => {
    try {
      const { mission, sim } = getMissionSim(mission_id);
      const r = stepMission(mission, sim, autopilot(sim.state()));
      return wait({ ...OK, message: `Tick ${r.applied_tick} applied`, mission, applied_tick: r.applied_tick, events: r.events, warnings: r.warnings, state: sim.state() }, 10);
    } catch (e) {
      return Promise.reject(e);
    }
  }),
  getWeather: guard((mission_id: string): Promise<MissionWeatherResponse> => {
    const { sim } = getMissionSim(mission_id);
    return wait({ ...OK, mission_id, tick: sim.tick, weather: sim.weather });
  }),
  getState: guard((mission_id: string): Promise<MissionStateResponse> => {
    const { mission, sim } = getMissionSim(mission_id);
    return wait({ ...OK, mission, state: sim.state() });
  }),
  getReport: guard((mission_id: string): Promise<MissionReportResponse> => {
    const { mission, sim } = getMissionSim(mission_id);
    return wait({ ...OK, mission, report: sim.report() });
  }),
};

export { categoryOf };
