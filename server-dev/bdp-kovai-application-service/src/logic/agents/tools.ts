import { OrderCategory } from "../../bdp-kovai-data/model/common.model";
import { CrashRisk, CrashRiskRequest, ICrashPredictor, IOrderParser, ParsedOrder } from "./agent.model";
import { ForecastRoute, Round } from "./flight_math";

/**
 * Rule-based stand-ins for the two LLM tools. Each implements the interface the LLM version will,
 * so swapping one in changes nothing else.
 */

/** Reads the simulator's CSV row: {order_id, description: "[Category] text", mass, x, y, request_tick}. */
export class RuleOrderParser implements IOrderParser {
  public async Parse(raw_input: string): Promise<ParsedOrder> {
    let row: any;
    try {
      row = JSON.parse(raw_input);
    } catch (error) {
      throw new Error("Raw input is not a JSON row");
    }
    const description = String(row.description ?? row.text ?? "");
    const tag = /^\s*\[([^\]]+)\]/.exec(description);
    const category = Object.values(OrderCategory).find((c) => tag && c.toLowerCase() === tag[1].trim().toLowerCase()) || OrderCategory.Standard;
    const mass = Number(row.mass);
    const x = Number(row.x);
    const y = Number(row.y);
    if (!Number.isFinite(mass) || mass <= 0 || !Number.isFinite(x) || !Number.isFinite(y)) {
      throw new Error("Mass or destination is missing or not a number");
    }
    return {
      category: category,
      description: description.replace(/^\s*\[[^\]]+\]\s*/, ""),
      mass_kg: mass,
      dest_x: x,
      dest_y: y,
      request_tick: Number.isFinite(Number(row.request_tick)) ? Number(row.request_tick) : 0,
      parsed_by: "rule",
      tagged: !!tag && category.toLowerCase() === tag[1].trim().toLowerCase(),
    };
  }
}

/**
 * Crash risk from the battery margin alone.
 * 0 when the battery covers the rest of the route even in a storm, 1 when it does not cover it in the current weather,
 * and in between by how much of that gap the battery covers.
 */
export class MarginCrashPredictor implements ICrashPredictor {
  public async Predict(request: CrashRiskRequest): Promise<CrashRisk> {
    const now = ForecastRoute(request.battery, request.position, request.stops, request.drone.discharge, request.weather, 2).battery_needed;
    const storm = ForecastRoute(request.battery, request.position, request.stops, request.drone.discharge, "STORMY", 2).battery_needed;
    let probability: number;
    if (request.battery >= storm) {
      probability = 0;
    } else if (request.battery <= now || storm <= now) {
      probability = 1;
    } else {
      probability = (storm - request.battery) / (storm - now);
    }
    return {
      probability: Round(probability, 3),
      reason: `Battery ${Round(request.battery, 1)}%. The rest of the route needs ${Round(now, 1)}% in ${request.weather} weather and ${Round(storm, 1)}% in a storm.`,
    };
  }
}

// bde_kovai_logic_version: 1.0.0
