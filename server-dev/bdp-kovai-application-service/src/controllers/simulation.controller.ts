import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseController } from "@bd-framework/bdf-server";
import { Request, Response, Router } from "express";
import { SimulationError, SimulationLogic } from "../logic/simulation.logic";
import {
  ClearDataResponse,
  GenerateOrdersResponse,
  ImportSimDataRequest,
  ImportSimDataResponse,
  MissionReportResponse,
  MissionStateResponse,
  MissionWeatherResponse,
  StartMissionRequest,
  StartMissionResponse,
  TickResponse,
} from "../logic/simulation.model";
import { SimClient } from "../services/sim_client.service";
import { KovaiServerConfig } from "../config/server.config";

// bde_kovai_api_gateway_controller_version: 1.0.0
export class SimulationController extends BDFBaseController {
  constructor(version: string, route_path: string) {
    super(version, route_path);
  }

  protected DefineCustomMiddleWares(router: Router) {
    // Open for the demo, like the GraphQL API.
  }

  public DefineRoutes(router: Router) {
    router.post("/import", async (req: any, res: any) => await this.importSimData(req, res));
    router.post("/clear", async (req: any, res: any) => await this.clearData(req, res));
    router.post("/orders/generate", async (req: any, res: any) => await this.generateOrders(req, res));
    router.post("/missions", async (req: any, res: any) => await this.startMission(req, res));
    router.post("/missions/:mission_id/tick", async (req: any, res: any) => await this.tick(req, res));
    router.get("/missions/:mission_id/weather", async (req: any, res: any) => await this.getWeather(req, res));
    router.get("/missions/:mission_id/state", async (req: any, res: any) => await this.getState(req, res));
    router.get("/missions/:mission_id/report", async (req: any, res: any) => await this.getReport(req, res));
  }

  private simulationLogic: SimulationLogic;

  private GetSimulationLogic(): SimulationLogic {
    if (Utils.IsNull(this.simulationLogic)) {
      this.simulationLogic = new SimulationLogic(new SimClient((this.bdf_server_config as KovaiServerConfig).SIM_API_URL()));
    }
    return this.simulationLogic;
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Pulls the sim's drones, its orders, or both into the database. Rows already stored are skipped. Body: { dataset, drones?, orders? }. */
  public async importSimData(req: Request, res: Response) {
    try {
      let importReq: ImportSimDataRequest = (req.body || {}) as ImportSimDataRequest;
      let result = await this.GetSimulationLogic().ImportSimData(importReq.dataset || "full", undefined, importReq.drones !== false, importReq.orders !== false);
      let response = this.GetSuccessMessage<ImportSimDataResponse>(
        {
          ...result,
          status: ResponseStatus.Success,
          error: undefined,
        },
        `Imported ${result.drones_created} drones and ${result.orders_created} orders`
      );
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("importSimData", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Stops any running mission and removes every drone, order and per-mission row. Mission rows and scores are kept. */
  public async clearData(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().ClearData();
      let response = this.GetSuccessMessage<ClearDataResponse>(
        { ...result, status: ResponseStatus.Success, error: undefined },
        `Cleared ${result.drones_cleared} drones and ${result.orders_cleared} orders`
      );
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("clearData", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Has the LLM write orders and stores them. Body: { count, max_mass_kg, max_distance, last_tick, notes }, all optional. */
  public async generateOrders(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().GenerateOrders(req.body || {});
      let response = this.GetSuccessMessage<GenerateOrdersResponse>(
        { ...result, status: ResponseStatus.Success, error: undefined },
        `Generated ${result.orders_created} orders`
      );
      return res.status(201).send(response);
    } catch (error) {
      return this.SendError("generateOrders", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Starts a mission in the sim and the database. Returns the mission row and the tick-0 state. */
  public async startMission(req: Request, res: Response) {
    try {
      let startReq: StartMissionRequest = (req.body || {}) as StartMissionRequest;
      let result = await this.GetSimulationLogic().StartMission(startReq);
      let response = this.GetSuccessMessage<StartMissionResponse>(
        {
          mission: result.mission,
          state: result.state,
          status: ResponseStatus.Success,
          error: undefined,
        },
        "Mission started"
      );
      return res.status(201).send(response);
    } catch (error) {
      return this.SendError("startMission", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Advances the mission one tick. The managers decide every drone's action; the caller sends nothing. */
  public async tick(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().Tick(req.params.mission_id);
      let response = this.GetSuccessMessage<TickResponse>(
        {
          mission: result.mission,
          applied_tick: result.result.applied_tick,
          events: result.result.events,
          warnings: result.result.warnings,
          decisions: result.decisions,
          state: result.result.state,
          status: ResponseStatus.Success,
          error: undefined,
        },
        `Tick ${result.result.applied_tick} applied`
      );
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("tick", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  public async getWeather(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().GetWeather(req.params.mission_id);
      let response = this.GetSuccessMessage<MissionWeatherResponse>({
        mission_id: req.params.mission_id,
        tick: result.tick,
        weather: result.weather,
        status: ResponseStatus.Success,
        error: undefined,
      });
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("getWeather", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  public async getState(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().GetState(req.params.mission_id);
      let response = this.GetSuccessMessage<MissionStateResponse>({
        mission: result.mission,
        state: result.state,
        status: ResponseStatus.Success,
        error: undefined,
      });
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("getState", req, res, error as Error);
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  public async getReport(req: Request, res: Response) {
    try {
      let result = await this.GetSimulationLogic().GetReport(req.params.mission_id);
      let response = this.GetSuccessMessage<MissionReportResponse>({
        mission: result.mission,
        report: result.report,
        status: ResponseStatus.Success,
        error: undefined,
      });
      return res.status(200).send(response);
    } catch (error) {
      return this.SendError("getReport", req, res, error as Error);
    }
  }

  private SendError(method: string, req: Request, res: Response, error: Error) {
    let statusCode = error instanceof SimulationError ? error.status_code : 500;
    console.log(`[SimulationController][${method}]-EXCEPTION - Mission: ${req.params?.mission_id || "-"}, Error: ${error?.message}`, statusCode === 500 ? error : "");
    let response = statusCode === 500 ? this.GetErrorMessageFromError(error) : this.GetErrorMessage(error.message);
    return res.status(statusCode).send(response);
  }
}
