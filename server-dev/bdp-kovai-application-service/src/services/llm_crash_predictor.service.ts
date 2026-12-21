import { CrashRisk, CrashRiskRequest, ICrashPredictor } from "../logic/agents/agent.model";
import { Distance, ForecastRoute, HUB, Round } from "../logic/agents/flight_math";
import { MarginCrashPredictor } from "../logic/agents/tools";
import { LLM_CONFIG, LlmClient } from "./llm.service";

const SYSTEM_PROMPT = `You estimate crash risk for a delivery drone, for the safety officer who decides whether it may fly.

How the world works:
- A drone flies from the hub to its delivery stops and back to the hub. It crashes if its battery reaches 0% before it lands at the hub.
- Flying one unit of distance costs the drone's discharge rate in battery percent, times a weather multiplier: CLEAR 1, WINDY 1.5, STORMY 2. A parked drone uses no battery.
- In STORMY weather the drone flies at half speed, so the same distance takes twice as many ticks.
- Weather is sticky. Each tick there is a 10% chance it is redrawn, with CLEAR, WINDY and STORMY equally likely. So it stays as it is for about 10 ticks on average, and over a long flight it is likely to change at least once.

You are given the drone, its battery, the route still to fly, how many ticks that takes, and the battery the route needs in each kind of weather. The numbers are computed for you and are exact: use them, do not recompute distances.

Estimate the probability that the drone runs out of battery before reaching the hub if it flies the rest of the route without stopping. Think about how long the flight is, how likely the weather is to turn worse or better during it, and how much spare battery there is against each case. A short flight in weather that would have to worsen at once is low risk; a long flight that only succeeds if the weather stays clear the whole way is high risk.

Answer with one JSON object and nothing else, no code fence:
{"working": "your reasoning in at most 40 words", "probability": 0.0, "reason": "one sentence of at most 30 words for the audit log, with the deciding numbers"}\n\nKeep it short: the officer is waiting on this answer before the drone may move.`;

export interface CrashPredictorUsage {
  predictor: string;
  model: string;
  llm_calls: number;
  llm_failures: number;
  cache_hits: number;
  decided_without_llm: number;
  input_tokens: number;
  output_tokens: number;
  max_llm_calls: number;
}

/**
 * The LLM crash predictor: the chance a drone runs out of battery on the rest of its route.
 * The exact battery arithmetic is done here and given to the model; the model judges the part that is uncertain, the weather turning mid-flight.
 * Clear-cut cases never reach the model: battery that covers the route in a storm is 0, battery that does not cover it in the current weather is 1.
 * Near-identical situations share one answer, and when the model cannot be reached the margin formula is used.
 */
export class LlmCrashPredictor implements ICrashPredictor {
  private static instance: LlmCrashPredictor;

  private readonly margin = new MarginCrashPredictor();
  /** Answers by situation. A promise, so two drones in the same situation in one tick share one call. */
  private readonly cache = new Map<string, Promise<CrashRisk>>();
  private readonly maxCalls = Number(process.env.CRASH_PREDICTOR_MAX_CALLS) > 0 ? Number(process.env.CRASH_PREDICTOR_MAX_CALLS) : 400;
  private usage = { llm_calls: 0, llm_failures: 0, cache_hits: 0, decided_without_llm: 0, input_tokens: 0, output_tokens: 0 };

  public static Instance(): LlmCrashPredictor {
    if (!LlmCrashPredictor.instance) {
      LlmCrashPredictor.instance = new LlmCrashPredictor();
    }
    return LlmCrashPredictor.instance;
  }

  public Usage(): CrashPredictorUsage {
    return { predictor: "llm", model: LLM_CONFIG.model_name, ...this.usage, max_llm_calls: this.maxCalls };
  }

  public async Predict(request: CrashRiskRequest): Promise<CrashRisk> {
    const need = (weather: string) => ForecastRoute(request.battery, request.position, request.stops, request.drone.discharge, weather, 2).battery_needed;
    const clear = need("CLEAR");
    const windy = need("WINDY");
    const stormy = need("STORMY");
    const now = need(request.weather);
    const battery = request.battery;

    if (battery >= stormy) {
      this.usage.decided_without_llm++;
      return { probability: 0, reason: `Battery ${Round(battery, 1)}% covers the rest of the route even in a storm (${Round(stormy, 1)}%).` };
    }
    if (battery <= now) {
      this.usage.decided_without_llm++;
      return { probability: 1, reason: `Battery ${Round(battery, 1)}% does not cover the rest of the route in ${request.weather} weather (${Round(now, 1)}%).` };
    }

    let distance = 0;
    let from = request.position;
    for (const stop of [...request.stops, HUB]) {
      distance += Distance(from, stop);
      from = stop;
    }
    const ticksClear = Math.ceil(distance / request.drone.speed);

    // Battery to 5%, needs to 5%, flight time to 2 ticks: situations this close get the same answer.
    const bucket = (v: number, step: number) => Math.round(v / step) * step;
    const key = [request.drone.type, request.weather, bucket(battery, 5), bucket(clear, 5), bucket(ticksClear, 2)].join("|");
    const cached = this.cache.get(key);
    if (cached) {
      this.usage.cache_hits++;
      return await cached;
    }
    if (this.usage.llm_calls >= this.maxCalls) {
      const fallback = await this.margin.Predict(request);
      return { probability: fallback.probability, reason: `${fallback.reason} (LLM call limit of ${this.maxCalls} reached; margin formula used.)` };
    }

    const facts = [
      `Drone: ${request.drone.type}, speed ${request.drone.speed} units per tick, discharge ${request.drone.discharge}% per unit in clear weather.`,
      `Battery now: ${Round(battery, 1)}%.`,
      `Weather now: ${request.weather}.`,
      `Route still to fly: ${request.stops.length} delivery stop(s), then the hub. ${Round(distance, 1)} units in total.`,
      `Flight time: ${ticksClear} ticks at full speed, ${ticksClear * 2} ticks if it is stormy the whole way.`,
      `Battery the route needs: ${Round(clear, 1)}% if CLEAR throughout, ${Round(windy, 1)}% if WINDY throughout, ${Round(stormy, 1)}% if STORMY throughout.`,
      `Spare battery in the current weather: ${Round(battery - now, 1)}%.`,
    ].join("\n");

    const answer = this.Ask(facts, request);
    this.cache.set(key, answer);
    return await answer;
  }

  private async Ask(facts: string, request: CrashRiskRequest): Promise<CrashRisk> {
    this.usage.llm_calls++;
    try {
      const answer = await LlmClient.AskJson(SYSTEM_PROMPT, facts);
      this.usage.input_tokens += answer.input_tokens;
      this.usage.output_tokens += answer.output_tokens;
      const probability = Number(answer.value?.probability);
      if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
        throw new Error("the model's probability was not between 0 and 1");
      }
      return { probability: Round(probability, 3), reason: `LLM: ${String(answer.value.reason || "").slice(0, 300)}` };
    } catch (error) {
      this.usage.llm_failures++;
      const fallback = await this.margin.Predict(request);
      return { probability: fallback.probability, reason: `${fallback.reason} (LLM predictor failed: ${(error as Error).message}; margin formula used.)` };
    }
  }
}

/** The predictor drone watch uses: CRASH_PREDICTOR=llm for the LLM, anything else for the margin formula. */
export function GetCrashPredictor(): ICrashPredictor {
  return (process.env.CRASH_PREDICTOR || "").toLowerCase() === "llm" ? LlmCrashPredictor.Instance() : new MarginCrashPredictor();
}

export function GetCrashPredictorUsage(): CrashPredictorUsage | { predictor: string } {
  return (process.env.CRASH_PREDICTOR || "").toLowerCase() === "llm" ? LlmCrashPredictor.Instance().Usage() : { predictor: "margin" };
}
