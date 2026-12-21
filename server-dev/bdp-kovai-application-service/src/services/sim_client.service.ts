/** Shapes returned by the KovaiDelivery simulation API (sim_api in the hackathon repo). */

export type SimPosition = [number, number];
export type SimWeather = "CLEAR" | "WINDY" | "STORMY";
export type SimDroneStatus = "IDLE" | "IN_TRANSIT" | "CHARGING" | "CRASHED";

export interface SimFleetDrone {
  name: string;
  type: string;
  capacity: number;
  speed: number;
  discharge_rate: number;
}

export interface SimOrderRow {
  id: number;
  text: string;
  mass: number;
  dest: SimPosition;
  tick: number;
  /** The CSV row exactly as written. */
  raw: Record<string, string>;
}

export interface SimDroneState {
  pos: SimPosition;
  bat: number;
  load: number;
  capacity: number;
  status: SimDroneStatus;
  speed: number;
  discharge: number;
}

export interface SimPendingOrder {
  id: number;
  text: string;
  mass: number;
  destination: SimPosition;
  status: string;
}

export interface SimInFlightOrder {
  id: number;
  text: string;
  mass: number;
  destination: SimPosition;
  drone: string;
}

export interface SimMissionSummary {
  mission_id: string;
  tick: number;
  max_ticks: number;
  drone_count: number;
  order_count: number;
  released_orders: number;
  finished: boolean;
  finish_reason: string | null;
}

export interface SimState {
  time: number;
  weather: SimWeather;
  drones: Record<string, SimDroneState>;
  pending_orders: SimPendingOrder[];
  in_flight_orders: SimInFlightOrder[];
  stats: { battery_used: number; distance_traveled: number; deliveries: number };
  mission: SimMissionSummary;
}

export type SimActionName = "MOVE" | "PICKUP" | "DELIVER" | "CHARGE";

export interface SimAction {
  action: SimActionName;
  params?: { target?: SimPosition; order_id?: number };
}

export interface SimEvent {
  type: "PICKED_UP" | "DELIVERED" | "ARRIVED" | "CRASHED" | "PICKUP_REFUSED" | "CHARGE_REFUSED";
  drone?: string;
  order_id?: number;
  position?: SimPosition;
  reason?: string;
}

export interface SimStepResult {
  applied_tick: number;
  events: SimEvent[];
  warnings: string[];
  state: SimState;
}

export interface SimReport extends SimMissionSummary {
  deliveries: number;
  service_level: number;
  distance_traveled: number;
  battery_used: number;
  efficiency_score: number;
  crashes: number;
  crashed_drones: string[];
}

export interface SimCreateMissionRequest {
  dataset?: string;
  drone_count?: number;
  order_count?: number;
  drone_names?: string[];
  order_ids?: number[];
  seed?: number;
  max_ticks?: number;
  storm_from?: number;
  storm_to?: number;
  /** The caller's own drones and orders, in place of the dataset's. */
  fleet?: SimFleetDrone[];
  orders?: { id: number; text: string; mass: number; dest: SimPosition; tick: number }[];
}

export class SimApiError extends Error {
  constructor(message: string, public readonly status_code: number) {
    super(message);
  }
}

/** Thin HTTP client for the simulation API. */
export class SimClient {
  constructor(private readonly baseUrl: string) {}

  public async GetFleet(dataset: string): Promise<SimFleetDrone[]> {
    const result = await this.Call<{ drones: SimFleetDrone[] }>("GET", `/fleet?dataset=${encodeURIComponent(dataset)}`);
    return result.drones;
  }

  public async GetOrders(dataset: string): Promise<SimOrderRow[]> {
    const result = await this.Call<{ orders: SimOrderRow[] }>("GET", `/orders?dataset=${encodeURIComponent(dataset)}`);
    return result.orders;
  }

  public async CreateMission(request: SimCreateMissionRequest): Promise<SimState> {
    return await this.Call<SimState>("POST", "/missions", request);
  }

  public async GetState(sim_mission_id: string): Promise<SimState> {
    return await this.Call<SimState>("GET", `/missions/${sim_mission_id}/state`);
  }

  public async GetWeather(sim_mission_id: string): Promise<{ tick: number; weather: SimWeather }> {
    return await this.Call<{ tick: number; weather: SimWeather }>("GET", `/missions/${sim_mission_id}/weather`);
  }

  public async Step(sim_mission_id: string, actions: Record<string, SimAction>): Promise<SimStepResult> {
    return await this.Call<SimStepResult>("POST", `/missions/${sim_mission_id}/step`, { actions: actions });
  }

  public async GetReport(sim_mission_id: string): Promise<SimReport> {
    return await this.Call<SimReport>("GET", `/missions/${sim_mission_id}/report`);
  }

  private async Call<RESULT>(method: "GET" | "POST", path: string, body?: object): Promise<RESULT> {
    let response: Response;
    try {
      response = await fetch(this.baseUrl + path, {
        method: method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      throw new SimApiError(`Simulation API not reachable at ${this.baseUrl}: ${(error as Error).message}`, 503);
    }
    const text = await response.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!response.ok) {
      throw new SimApiError(`Simulation API ${method} ${path} failed: ${data?.error || data?.detail || response.statusText}`, response.status);
    }
    return data as RESULT;
  }
}

// bde_kovai_service_version: 1.0.0
