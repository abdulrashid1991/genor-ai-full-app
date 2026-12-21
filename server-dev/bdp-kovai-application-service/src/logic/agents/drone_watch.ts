import { RuleFailAction, RuleStage, VerdictSource, WatchVerdict } from "../../bdp-kovai-data/model/common.model";
import { AgentDrone, CrashRisk, DroneRuleData, ICrashPredictor, RuleResult, WatchDecision, WatchRequest } from "./agent.model";
import { BatteryMultiplier, Distance, ForecastRoute, HUB, IsAtHub, OpenRouteLength, Point, PredictMove, Round } from "./flight_math";

/** The checks drone watch knows. A drone_rule row switches one on and sets its threshold. */
const KNOWN_CODES = [
  "PF_READY_AT_HUB",
  "PF_PAYLOAD_FIT",
  "PF_CHARGED",
  "PF_ROUND_TRIP_RESERVE",
  "PF_SAFE_RETURN",
  "PF_NOT_STORMY",
  "PF_LLM_CRASH_RISK",
  "IF_SAFE_RETURN",
  "IF_POINT_OF_NO_RETURN",
  "IF_WEATHER_HOLD",
  "IF_STORM_BEFORE_HALFWAY",
  "IF_LLM_CRASH_RISK",
  "ONE_WAY_TRIPS",
];

/** The checks that assume the drone flies home. They do not apply to a one-way trip, which has its own check. */
const ROUND_TRIP_ONLY = ["PF_ROUND_TRIP_RESERVE", "PF_SAFE_RETURN", "PF_LLM_CRASH_RISK", "IF_SAFE_RETURN", "IF_POINT_OF_NO_RETURN", "IF_WEATHER_HOLD", "IF_STORM_BEFORE_HALFWAY", "IF_LLM_CRASH_RISK"];

/** The engine counts a battery of exactly 0% as a crash, so "enough to get home" always means landing with at least this much. */
const MIN_LANDING_BATTERY = 1;
/** A one-way trip ends away from the hub; it must end with at least this much, so the parked drone is never at 0%. */
const MIN_PARKED_BATTERY = 1;

interface Check {
  passed: boolean;
  value?: number;
  detail: string;
}

/**
 * Drone watch: no drone is lost. It has the final say on every action a drone asks for.
 * Mandatory rules decide first. Only if all pass do the advisory rules count, and of those only the
 * crash-risk rule can stop a flight by itself; the others are recorded as warnings.
 * Holding position costs no battery, so "wait for better weather" is always a safe answer.
 */
export class DroneWatch {
  private readonly rules: DroneRuleData[];

  constructor(rules: DroneRuleData[], private readonly predictor: ICrashPredictor) {
    this.rules = rules.filter((r) => r.enabled !== false).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  /** The threshold of a rule for a drone type, or the fallback when the rule is off. */
  public Threshold(code: string, drone: AgentDrone, fallback: number): number {
    const rule = this.RulesFor(drone).find((r) => this.BaseCode(r.rule_code) === code);
    return rule && rule.threshold !== undefined && rule.threshold !== null ? rule.threshold : fallback;
  }

  /**
   * One-way trips: undefined when the ONE_WAY_TRIPS rule is off, otherwise the most drones that may be parked
   * away from the hub (Infinity when the rule has no threshold).
   */
  public OneWayLimit(): number {
    const rule = this.rules.find((r) => this.BaseCode(r.rule_code) === "ONE_WAY_TRIPS");
    if (!rule) {
      return undefined;
    }
    return rule.threshold === undefined || rule.threshold === null ? Number.POSITIVE_INFINITY : rule.threshold;
  }

  /** Would a trip pass the pre-flight rules now? Used by the trip planner and the order manager, so they never plan what drone watch would refuse. */
  public async CheckTrip(drone: AgentDrone, battery: number, stops: Point[], trip_mass: number, weather: string, one_way: boolean = false): Promise<WatchDecision> {
    return await this.Judge({
      kind: "TakeOff",
      drone: drone,
      battery: battery,
      position: HUB,
      crashed: false,
      weather: weather,
      action: { action: "MOVE", params: { target: stops[0] } },
      trip_mass: trip_mass,
      stops: stops,
      one_way: one_way,
    });
  }

  public async Judge(request: WatchRequest): Promise<WatchDecision> {
    const stage = this.StageOf(request);
    const stageLabel = IsAtHub(request.position) ? RuleStage.PreFlight : RuleStage.InFlight;
    if (!stage) {
      // Pickups after the first, delivering and charging carry no risk a rule covers.
      return { stage: stageLabel, verdict: WatchVerdict.Proceed, verdict_source: VerdictSource.AllPassed, mandatory_passed: true, reason: "No rule applies to this action", rule_results: [] };
    }

    const rules = this.RulesFor(request.drone)
      .filter((r) => r.stage === stage || r.stage === RuleStage.Both)
      .filter((r) => (request.one_way ? !ROUND_TRIP_ONLY.includes(this.BaseCode(r.rule_code)) : this.BaseCode(r.rule_code) !== "ONE_WAY_TRIPS"));
    const needsRisk = request.kind !== "Return" && rules.some((r) => this.BaseCode(r.rule_code).endsWith("LLM_CRASH_RISK"));
    const isRiskRule = (r: DroneRuleData) => this.BaseCode(r.rule_code).endsWith("LLM_CRASH_RISK");
    const results: RuleResult[] = [];
    const run = (rule: DroneRuleData, withRisk: CrashRisk) => {
      const check = this.Evaluate(this.BaseCode(rule.rule_code), rule, request, withRisk);
      if (check) {
        results.push({
          rule_code: rule.rule_code,
          rule_name: rule.rule_name,
          mandatory: rule.mandatory,
          passed: check.passed,
          value: check.value === undefined ? undefined : Round(check.value, 2),
          threshold: rule.threshold === null ? undefined : rule.threshold,
          on_fail: rule.on_fail,
          detail: check.detail,
        });
      }
    };
    rules.filter((r) => !isRiskRule(r)).forEach((r) => run(r, undefined));

    // The crash predictor is asked only when the mandatory rules let the flight go: they take precedence, so its answer could not change a refusal.
    let risk: CrashRisk;
    if (needsRisk && !results.some((r) => r.mandatory && !r.passed && r.on_fail !== RuleFailAction.Warn)) {
      risk = await this.predictor.Predict({ drone: request.drone, battery: request.battery, position: request.position, stops: request.stops || [], weather: request.weather, stage: stage });
      rules.filter(isRiskRule).forEach((r) => run(r, risk));
    }

    const decision: WatchDecision = {
      stage: stage,
      verdict: WatchVerdict.Proceed,
      verdict_source: VerdictSource.AllPassed,
      mandatory_passed: true,
      reason: "All rules passed",
      rule_results: results,
      crash_probability: risk?.probability,
      llm_reason: risk?.reason,
    };

    const failedMandatory = results.find((r) => r.mandatory && !r.passed && r.on_fail !== RuleFailAction.Warn);
    if (failedMandatory) {
      decision.mandatory_passed = false;
      decision.verdict = this.VerdictOf(failedMandatory.on_fail);
      decision.verdict_source = VerdictSource.MandatoryRule;
      decision.failed_rule_code = failedMandatory.rule_code;
      decision.reason = `${failedMandatory.rule_name}: ${failedMandatory.detail}`;
      // Holding only helps while the weather can still improve. In clear weather it never will:
      // an outbound drone turns back instead, and a drone flying home keeps going.
      if (decision.verdict === WatchVerdict.Hold && request.weather === "CLEAR" && !request.one_way) {
        if (request.kind === "Leg") {
          decision.verdict = WatchVerdict.Abort;
          decision.reason += ". The weather is already clear, so waiting cannot help: turn back";
        } else if (request.kind === "Return") {
          decision.verdict = WatchVerdict.Proceed;
          decision.reason += ". The weather is already clear, so waiting cannot help: keep flying home";
        }
      }
      return decision;
    }

    const warnings = results.filter((r) => !r.passed);
    const riskFailed = warnings.find((r) => this.BaseCode(r.rule_code).endsWith("LLM_CRASH_RISK"));
    if (riskFailed) {
      decision.verdict = stage === RuleStage.PreFlight ? WatchVerdict.Reject : WatchVerdict.Abort;
      decision.verdict_source = VerdictSource.LLMScore;
      decision.failed_rule_code = riskFailed.rule_code;
      decision.reason = `${riskFailed.rule_name}: ${riskFailed.detail}`;
    } else if (warnings.length > 0) {
      decision.verdict_source = VerdictSource.AdvisoryRule;
      decision.reason = "Proceed with warnings: " + warnings.map((w) => w.rule_name).join(", ");
    }
    return decision;
  }

  // ----- the checks -----

  private Evaluate(code: string, rule: DroneRuleData, request: WatchRequest, risk: CrashRisk): Check {
    const drone = request.drone;
    const stops = request.stops || [];
    const threshold = rule.threshold;
    const weather = request.weather;
    switch (code) {
      case "PF_READY_AT_HUB":
        return { passed: IsAtHub(request.position) && !request.crashed, detail: request.crashed ? "Drone has crashed" : IsAtHub(request.position) ? "At the hub" : "Not at the hub" };

      case "PF_PAYLOAD_FIT": {
        const mass = request.trip_mass || 0;
        return { passed: mass <= drone.capacity + 1e-9, value: mass, detail: `${Round(mass, 2)} kg on a ${drone.capacity} kg drone` };
      }

      case "PF_CHARGED": {
        const need = threshold ?? 100;
        return { passed: request.battery >= need - 1e-9, value: request.battery, detail: `Battery ${Round(request.battery, 1)}%, needs ${need}%` };
      }

      case "PF_ROUND_TRIP_RESERVE": {
        const forecast = ForecastRoute(request.battery, request.position, stops, drone.discharge, weather, 1);
        const reserve = threshold ?? 0;
        return {
          passed: forecast.final_battery >= reserve - 1e-9,
          value: forecast.final_battery,
          detail: `Route of ${Round(forecast.distance, 1)} units in ${weather} weather needs ${Round(forecast.battery_needed, 1)}%, leaving ${Round(forecast.final_battery, 1)}% (reserve ${reserve}%)`,
        };
      }

      case "PF_SAFE_RETURN": {
        const multiplier = threshold ?? 2;
        const forecast = ForecastRoute(request.battery, request.position, stops, drone.discharge, weather, multiplier);
        return {
          passed: forecast.safe_return_margin >= MIN_LANDING_BATTERY,
          value: forecast.safe_return_margin,
          detail:
            forecast.safe_return_margin >= MIN_LANDING_BATTERY
              ? `From every stop the battery covers the flight home at x${multiplier} (smallest spare ${Round(forecast.safe_return_margin, 1)}%)`
              : `At a stop the battery would have ${Round(forecast.safe_return_margin, 1)}% spare for the flight home at x${multiplier}; it needs ${MIN_LANDING_BATTERY}%`,
        };
      }

      case "PF_NOT_STORMY":
        return { passed: weather !== "STORMY", detail: `Weather is ${weather}` };

      case "PF_LLM_CRASH_RISK":
      case "IF_LLM_CRASH_RISK":
        if (!risk) {
          return undefined;
        }
        return { passed: risk.probability < (threshold ?? 1), value: risk.probability, detail: `Crash probability ${risk.probability} (limit ${threshold ?? 1}). ${risk.reason}` };

      case "IF_SAFE_RETURN": {
        const multiplier = threshold ?? 1;
        const target = request.action.params?.target as Point;
        const move = PredictMove(request.position, target, drone.speed, drone.discharge, weather);
        const after = request.battery - move.battery_cost;
        const home = Distance(move.position, HUB) * drone.discharge * multiplier;
        return {
          passed: after - home >= MIN_LANDING_BATTERY,
          value: after - home,
          detail: `After this move in ${weather} weather: battery ${Round(after, 1)}%, flight home at x${multiplier} needs ${Round(home, 1)}% plus ${MIN_LANDING_BATTERY}% to land`,
        };
      }

      case "IF_POINT_OF_NO_RETURN":
      case "IF_WEATHER_HOLD": {
        if (request.kind !== "Leg" || stops.length === 0) {
          return undefined;
        }
        const reserve = threshold ?? 0;
        const assumed = code === "IF_WEATHER_HOLD" ? weather : "CLEAR";
        const need = (Distance(request.position, stops[0]) + Distance(stops[0], HUB)) * drone.discharge * BatteryMultiplier(assumed);
        const left = request.battery - need;
        return {
          passed: left >= reserve - 1e-9,
          value: left,
          detail: `Next stop and home in ${assumed} weather needs ${Round(need, 1)}%, battery ${Round(request.battery, 1)}%, leaving ${Round(left, 1)}% (reserve ${reserve}%)`,
        };
      }

      case "ONE_WAY_TRIPS": {
        // Holding costs nothing, so a one-way drone is safe while, after this move, its battery still covers
        // the rest of the way to its last stop in clear weather. It then only moves when the weather allows.
        const target = request.action.params?.target as Point;
        if (!target || stops.length === 0) {
          return undefined;
        }
        const move = PredictMove(request.position, target, drone.speed, drone.discharge, weather);
        const after = request.battery - move.battery_cost;
        const rest = OpenRouteLength(move.position, stops) * drone.discharge;
        // A move in clear weather keeps the spare battery as it was, so in flight it needs only half the margin:
        // the simulator reports the battery to one decimal, and that rounding must never strand a drone short of its stop.
        const spare = weather === "CLEAR" && !IsAtHub(request.position) ? MIN_PARKED_BATTERY / 2 : MIN_PARKED_BATTERY;
        return {
          passed: after - rest >= spare,
          value: after - rest,
          detail: `One-way trip. After this move in ${weather} weather: battery ${Round(after, 1)}%, the rest of the way in clear weather needs ${Round(rest, 1)}% plus ${spare}% to park`,
        };
      }

      case "IF_STORM_BEFORE_HALFWAY": {
        if (request.kind !== "Leg" || stops.length === 0) {
          return undefined;
        }
        const early = Distance(request.position, HUB) < Distance(request.position, stops[0]);
        return { passed: !(weather === "STORMY" && early), detail: weather === "STORMY" ? (early ? "Stormy and still closer to the hub than to the stop" : "Stormy but past halfway") : `Weather is ${weather}` };
      }

      default:
        return undefined;
    }
  }

  // ----- helpers -----

  /** Pre-flight rules at a trip's first pickup and at take-off, in-flight rules on every move away from the hub: towards a stop or back home. */
  private StageOf(request: WatchRequest): RuleStage {
    if (request.kind === "FirstPickup" || request.kind === "TakeOff") {
      return RuleStage.PreFlight;
    }
    if (request.kind === "Leg" || (request.kind === "Return" && !IsAtHub(request.position))) {
      return RuleStage.InFlight;
    }
    return undefined;
  }

  private BaseCode(rule_code: string): string {
    let best = "";
    for (const code of KNOWN_CODES) {
      if ((rule_code === code || rule_code.startsWith(code + "_")) && code.length > best.length) {
        best = code;
      }
    }
    return best;
  }

  /** The rules for a drone type: a row with that drone type replaces the general row of the same check. */
  private RulesFor(drone: AgentDrone): DroneRuleData[] {
    const chosen = new Map<string, DroneRuleData>();
    for (const rule of this.rules) {
      const base = this.BaseCode(rule.rule_code);
      if (!base || (rule.drone_type && rule.drone_type !== drone.type)) {
        continue;
      }
      const current = chosen.get(base);
      if (!current || (rule.drone_type && !current.drone_type)) {
        chosen.set(base, rule);
      }
    }
    return [...chosen.values()].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  private VerdictOf(on_fail: RuleFailAction): WatchVerdict {
    switch (on_fail) {
      case RuleFailAction.Abort:
        return WatchVerdict.Abort;
      case RuleFailAction.ReturnToHub:
        return WatchVerdict.ReturnToHub;
      case RuleFailAction.Charge:
        return WatchVerdict.Charge;
      case RuleFailAction.Hold:
        return WatchVerdict.Hold;
      default:
        return WatchVerdict.Reject;
    }
  }
}

// bde_kovai_logic_version: 1.0.0
