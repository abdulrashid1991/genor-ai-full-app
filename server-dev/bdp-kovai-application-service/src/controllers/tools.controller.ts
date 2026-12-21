import { ResponseStatus } from "@bd-framework/bdf-core";
import { BDFBaseController } from "@bd-framework/bdf-server";
import { Request, Response, Router } from "express";
import { DroneType, RuleStage } from "../bdp-kovai-data/model/common.model";
import { GetCrashPredictor, GetCrashPredictorUsage } from "../services/llm_crash_predictor.service";
import { GetOrderParser, GetOrderParserUsage } from "../services/llm_order_parser.service";

// bde_kovai_api_gateway_controller_version: 1.0.0
/** The tools the managers use, as plain REST endpoints. */
export class ToolsController extends BDFBaseController {
  constructor(version: string, route_path: string) {
    super(version, route_path);
  }

  protected DefineCustomMiddleWares(router: Router) {
    // Open for the demo, like the GraphQL API.
  }

  public DefineRoutes(router: Router) {
    router.post("/order-parser", async (req: any, res: any) => await this.parseOrder(req, res));
    router.get("/order-parser", async (req: any, res: any) => await this.orderParserUsage(req, res));
    router.post("/crash-predictor", async (req: any, res: any) => await this.predictCrash(req, res));
    router.get("/crash-predictor", async (req: any, res: any) => await this.crashPredictorUsage(req, res));
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** { raw_input }: the order as received, a system row or free text. Returns the structured order. */
  public async parseOrder(req: Request, res: Response) {
    try {
      const raw = (req.body || {}).raw_input;
      const raw_input = typeof raw === "string" ? raw : raw ? JSON.stringify(raw) : "";
      if (!raw_input.trim()) {
        return res.status(400).send(this.GetErrorMessage("raw_input is required"));
      }
      const started = Date.now();
      try {
        const order = await GetOrderParser().Parse(raw_input);
        return res.status(200).send(this.GetSuccessMessage<any>({ order: order, took_ms: Date.now() - started, status: ResponseStatus.Success, error: undefined }, "Order parsed"));
      } catch (error) {
        // The order could not be read: an answer about the order, not a server fault.
        const message = (error as Error).message;
        return res.status(422).send({ ...this.GetErrorMessage(message), took_ms: Date.now() - started });
      }
    } catch (error) {
      console.log(`[ToolsController][parseOrder]-EXCEPTION - Error: ${(error as Error)?.message}`, error);
      return res.status(500).send(this.GetErrorMessageFromError(error as Error));
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Which parser is in use, and the LLM parser's call and token counts since the backend started. */
  public async orderParserUsage(req: Request, res: Response) {
    try {
      return res.status(200).send(this.GetSuccessMessage<any>({ ...GetOrderParserUsage(), status: ResponseStatus.Success, error: undefined }, "Order parser"));
    } catch (error) {
      console.log(`[ToolsController][orderParserUsage]-EXCEPTION - Error: ${(error as Error)?.message}`, error);
      return res.status(500).send(this.GetErrorMessageFromError(error as Error));
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /**
   * { drone: { type, speed, discharge }, battery, position: [x, y], stops: [[x, y]], weather }:
   * the chance the drone runs out of battery on the rest of its route.
   */
  public async predictCrash(req: Request, res: Response) {
    try {
      const body = req.body || {};
      const isPoint = (p: any) => Array.isArray(p) && p.length === 2 && p.every((v: any) => typeof v === "number" && Number.isFinite(v));
      const drone = body.drone || {};
      const problems: string[] = [];
      if (!Object.values(DroneType).includes(drone.type)) {
        problems.push(`drone.type must be one of ${Object.values(DroneType).join(", ")}`);
      }
      if (!(drone.speed > 0) || !(drone.discharge > 0)) {
        problems.push("drone.speed and drone.discharge must be positive numbers");
      }
      if (!(body.battery >= 0 && body.battery <= 100)) {
        problems.push("battery must be between 0 and 100");
      }
      if (!["CLEAR", "WINDY", "STORMY"].includes(body.weather)) {
        problems.push("weather must be CLEAR, WINDY or STORMY");
      }
      if (!isPoint(body.position ?? [0, 0]) || !Array.isArray(body.stops ?? []) || !(body.stops ?? []).every(isPoint)) {
        problems.push("position must be [x, y] and stops a list of [x, y]");
      }
      if (problems.length > 0) {
        return res.status(400).send(this.GetErrorMessage(problems.join("; ")));
      }
      const started = Date.now();
      const position = body.position ?? [0, 0];
      const risk = await GetCrashPredictor().Predict({
        drone: { name: drone.name || "adhoc", type: drone.type, capacity: drone.capacity || 0, speed: drone.speed, discharge: drone.discharge },
        battery: body.battery,
        position: position,
        stops: body.stops ?? [],
        weather: body.weather,
        stage: position[0] === 0 && position[1] === 0 ? RuleStage.PreFlight : RuleStage.InFlight,
      });
      return res.status(200).send(this.GetSuccessMessage<any>({ ...risk, took_ms: Date.now() - started, status: ResponseStatus.Success, error: undefined }, "Crash risk estimated"));
    } catch (error) {
      console.log(`[ToolsController][predictCrash]-EXCEPTION - Error: ${(error as Error)?.message}`, error);
      return res.status(500).send(this.GetErrorMessageFromError(error as Error));
    }
  }

  // bde_kovai_api_gateway_controller_method_version: 1.0.0
  /** Which predictor is in use, and the LLM predictor's call, cache and token counts since the backend started. */
  public async crashPredictorUsage(req: Request, res: Response) {
    try {
      return res.status(200).send(this.GetSuccessMessage<any>({ ...GetCrashPredictorUsage(), status: ResponseStatus.Success, error: undefined }, "Crash predictor"));
    } catch (error) {
      console.log(`[ToolsController][crashPredictorUsage]-EXCEPTION - Error: ${(error as Error)?.message}`, error);
      return res.status(500).send(this.GetErrorMessageFromError(error as Error));
    }
  }
}
