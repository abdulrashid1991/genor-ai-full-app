import { ACTOR_NAME, SIMULATION_URL } from "../config";
import type {
  ClearDataResponse,
  GenerateOrdersRequest,
  GenerateOrdersResponse,
  ImportPart,
  ImportSimDataResponse,
  MissionReportResponse,
  MissionStateResponse,
  MissionWeatherResponse,
  ServiceResponse,
  StartMissionRequest,
  StartMissionResponse,
  TickResponse,
} from "../types";

/** Calls the backend's /simulation routes. Responses are the ServiceResponse envelope with the data spread in. */
async function call<T extends ServiceResponse>(method: "GET" | "POST", path: string, body?: object): Promise<T> {
  const response = await fetch(SIMULATION_URL + path, {
    method,
    headers: { "x-actor": ACTOR_NAME, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!response.ok || data?.status === "Failed") {
    throw new Error(data?.message || data?.error || `${method} ${path} failed (${response.status})`);
  }
  return data as T;
}

export const restSimulation = {
  importSimData: (dataset: string, part: ImportPart = "all") =>
    call<ImportSimDataResponse>("POST", "/import", { dataset, drones: part !== "orders", orders: part !== "drones" }),
  clearData: () => call<ClearDataResponse>("POST", "/clear", {}),
  generateOrders: (request: GenerateOrdersRequest) => call<GenerateOrdersResponse>("POST", "/orders/generate", request),
  startMission: (request: StartMissionRequest) => call<StartMissionResponse>("POST", "/missions", request),
  tick: (mission_id: string) => call<TickResponse>("POST", `/missions/${mission_id}/tick`),
  getWeather: (mission_id: string) => call<MissionWeatherResponse>("GET", `/missions/${mission_id}/weather`),
  getState: (mission_id: string) => call<MissionStateResponse>("GET", `/missions/${mission_id}/state`),
  getReport: (mission_id: string) => call<MissionReportResponse>("GET", `/missions/${mission_id}/report`),
};
